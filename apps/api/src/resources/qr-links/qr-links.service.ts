import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import geoip from 'geoip-lite';
import { QrLink } from './entities/qr-link.entity';
import { QrScan } from './entities/qr-scan.entity';
import { QrEvent } from './entities/qr-event.entity';
import { CreateQrLinkDto } from './dto/create-qr-link.dto';
import { UpdateQrLinkDto } from './dto/update-qr-link.dto';

export interface QrScanContext {
  userAgent?: string;
  forwardedFor?: string | string[];
  remoteAddress?: string;
}

export interface QrLinkWithScans extends QrLink {
  scanCount: number;
}

export interface QrStats {
  total: number;
  byDay: { day: string; count: number }[];
  byCode: { code: string; count: number }[];
  byDevice: { deviceType: string; os: string; count: number }[];
  byCity: { city: string; region: string; country: string; count: number }[];
  byEvent: { code: string; eventType: string; count: number }[];
}

const DEFAULT_FALLBACK_URL = 'https://telar.co/';
const STATS_TIMEZONE = 'America/Bogota';
const EVENT_TYPE_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;

@Injectable()
export class QrLinksService {
  private readonly logger = new Logger(QrLinksService.name);

  constructor(
    @Inject('QR_LINKS_REPOSITORY')
    private readonly qrLinksRepository: Repository<QrLink>,
    @Inject('QR_SCANS_REPOSITORY')
    private readonly qrScansRepository: Repository<QrScan>,
    @Inject('QR_EVENTS_REPOSITORY')
    private readonly qrEventsRepository: Repository<QrEvent>,
  ) {}

  get fallbackUrl(): string {
    return process.env.QR_FALLBACK_URL || DEFAULT_FALLBACK_URL;
  }

  async resolveAndTrack(
    rawCode: string,
    context: QrScanContext,
  ): Promise<string> {
    const code = this.normalizeCode(rawCode);
    let link: QrLink | null = null;

    try {
      link = await this.qrLinksRepository.findOne({ where: { code } });
    } catch (error) {
      this.logger.error(
        `No se pudo resolver el código QR ${code}`,
        error as Error,
      );
      return this.fallbackUrl;
    }

    void this.trackScan(code, link?.id ?? null, context).catch((error) =>
      this.logger.error(
        `No se pudo registrar el escaneo de ${code}`,
        error as Error,
      ),
    );

    if (!link || !link.isActive) {
      return this.fallbackUrl;
    }

    return link.destinationUrl;
  }

  async registerPageView(
    rawCode: string,
    context: QrScanContext,
  ): Promise<void> {
    const code = this.normalizeCode(rawCode);
    const link = await this.qrLinksRepository.findOne({ where: { code } });

    if (!link) {
      return;
    }

    await this.trackScan(code, link.id, context);
  }

  async registerEvent(rawCode: string, rawEventType: string): Promise<void> {
    const code = this.normalizeCode(rawCode);
    const eventType = (rawEventType ?? '').trim().toLowerCase();

    if (!EVENT_TYPE_PATTERN.test(eventType)) {
      throw new BadRequestException('El tipo de evento no es válido');
    }

    const link = await this.qrLinksRepository.findOne({ where: { code } });

    if (!link) {
      return;
    }

    const event = this.qrEventsRepository.create({
      code,
      qrLinkId: link.id,
      eventType,
    });

    await this.qrEventsRepository.save(event);
  }

  async create(createDto: CreateQrLinkDto): Promise<QrLink> {
    const code = this.normalizeCode(createDto.code);
    const existing = await this.qrLinksRepository.findOne({ where: { code } });

    if (existing) {
      throw new ConflictException(
        `Ya existe un enlace QR con el código ${code}`,
      );
    }

    const link = this.qrLinksRepository.create({
      code,
      destinationUrl: createDto.destinationUrl,
      label: createDto.label ?? null,
      isActive: createDto.isActive ?? true,
    });

    return await this.qrLinksRepository.save(link);
  }

  async getAll(): Promise<QrLinkWithScans[]> {
    const links = await this.qrLinksRepository.find({ order: { code: 'ASC' } });

    const counts = await this.qrScansRepository
      .createQueryBuilder('scan')
      .select('scan.code', 'code')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('scan.code')
      .getRawMany<{ code: string; count: number }>();

    const countByCode = new Map(
      counts.map((row) => [row.code, Number(row.count)]),
    );

    return links.map((link) =>
      Object.assign(link, { scanCount: countByCode.get(link.code) ?? 0 }),
    );
  }

  async getById(id: string): Promise<QrLink> {
    if (!id) {
      throw new BadRequestException('El ID es requerido');
    }

    const link = await this.qrLinksRepository.findOne({ where: { id } });

    if (!link) {
      throw new NotFoundException(`Enlace QR con ID ${id} no encontrado`);
    }

    return link;
  }

  async update(id: string, updateDto: UpdateQrLinkDto): Promise<QrLink> {
    const link = await this.getById(id);

    if (updateDto.code !== undefined) {
      const code = this.normalizeCode(updateDto.code);
      if (code !== link.code) {
        const existing = await this.qrLinksRepository.findOne({
          where: { code },
        });
        if (existing) {
          throw new ConflictException(
            `Ya existe un enlace QR con el código ${code}`,
          );
        }
      }
      link.code = code;
    }

    if (updateDto.destinationUrl !== undefined) {
      link.destinationUrl = updateDto.destinationUrl;
    }

    if (updateDto.label !== undefined) {
      link.label = updateDto.label;
    }

    if (updateDto.isActive !== undefined) {
      link.isActive = updateDto.isActive;
    }

    await this.qrLinksRepository.save(link);

    return await this.getById(id);
  }

  async delete(id: string): Promise<{ message: string }> {
    await this.getById(id);
    await this.qrLinksRepository.softDelete(id);

    return { message: `Enlace QR con ID ${id} eliminado exitosamente` };
  }

  async getStats(from?: string, to?: string): Promise<QrStats> {
    const fromDate = this.parseDate(from, 'from');
    const toDate = this.parseDate(to, 'to');

    const base = () => {
      const qb = this.qrScansRepository.createQueryBuilder('scan');
      if (fromDate) {
        qb.andWhere('scan.scanned_at >= :fromDate', { fromDate });
      }
      if (toDate) {
        qb.andWhere('scan.scanned_at < :toDate', { toDate });
      }
      return qb;
    };

    const dayExpression = `to_char(date_trunc('day', scan.scanned_at AT TIME ZONE '${STATS_TIMEZONE}'), 'YYYY-MM-DD')`;

    const eventsQuery = this.qrEventsRepository
      .createQueryBuilder('event')
      .select('event.code', 'code')
      .addSelect('event.event_type', 'eventType')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('event.code')
      .addGroupBy('event.event_type')
      .orderBy('count', 'DESC');
    if (fromDate) {
      eventsQuery.andWhere('event.created_at >= :fromDate', { fromDate });
    }
    if (toDate) {
      eventsQuery.andWhere('event.created_at < :toDate', { toDate });
    }

    const [totalRow, byDay, byCode, byDevice, byCity, byEvent] =
      await Promise.all([
        base().select('COUNT(*)::int', 'count').getRawOne<{ count: number }>(),
        base()
          .select(dayExpression, 'day')
          .addSelect('COUNT(*)::int', 'count')
          .groupBy('day')
          .orderBy('day', 'ASC')
          .getRawMany<{ day: string; count: number }>(),
        base()
          .select('scan.code', 'code')
          .addSelect('COUNT(*)::int', 'count')
          .groupBy('scan.code')
          .orderBy('count', 'DESC')
          .getRawMany<{ code: string; count: number }>(),
        base()
          .select(`COALESCE(scan.device_type, 'desconocido')`, 'deviceType')
          .addSelect(`COALESCE(scan.os, 'desconocido')`, 'os')
          .addSelect('COUNT(*)::int', 'count')
          .groupBy('"deviceType"')
          .addGroupBy('os')
          .orderBy('count', 'DESC')
          .getRawMany<{ deviceType: string; os: string; count: number }>(),
        base()
          .select(`COALESCE(scan.city, 'Sin ciudad')`, 'city')
          .addSelect(`COALESCE(scan.region, '')`, 'region')
          .addSelect(`COALESCE(scan.country, '')`, 'country')
          .addSelect('COUNT(*)::int', 'count')
          .groupBy('city')
          .addGroupBy('region')
          .addGroupBy('country')
          .orderBy('count', 'DESC')
          .limit(50)
          .getRawMany<{
            city: string;
            region: string;
            country: string;
            count: number;
          }>(),
        eventsQuery.getRawMany<{
          code: string;
          eventType: string;
          count: number;
        }>(),
      ]);

    return {
      total: Number(totalRow?.count ?? 0),
      byDay: byDay.map((row) => ({ day: row.day, count: Number(row.count) })),
      byCode: byCode.map((row) => ({
        code: row.code,
        count: Number(row.count),
      })),
      byDevice: byDevice.map((row) => ({
        deviceType: row.deviceType,
        os: row.os,
        count: Number(row.count),
      })),
      byCity: byCity.map((row) => ({
        city: row.city,
        region: row.region,
        country: row.country,
        count: Number(row.count),
      })),
      byEvent: byEvent.map((row) => ({
        code: row.code,
        eventType: row.eventType,
        count: Number(row.count),
      })),
    };
  }

  private async trackScan(
    code: string,
    qrLinkId: string | null,
    context: QrScanContext,
  ): Promise<void> {
    const { deviceType, os } = this.parseUserAgent(context.userAgent);
    const location = this.lookupLocation(context);

    const scan = this.qrScansRepository.create({
      code,
      qrLinkId,
      deviceType,
      os,
      city: location.city,
      region: location.region,
      country: location.country,
    });

    await this.qrScansRepository.save(scan);
  }

  private lookupLocation(context: QrScanContext): {
    city: string | null;
    region: string | null;
    country: string | null;
  } {
    const empty = { city: null, region: null, country: null };
    const forwarded = Array.isArray(context.forwardedFor)
      ? context.forwardedFor[0]
      : context.forwardedFor;
    const candidate = (forwarded?.split(',')[0] ?? context.remoteAddress ?? '')
      .trim()
      .replace(/^::ffff:/, '');

    if (!candidate) {
      return empty;
    }

    try {
      const geo = geoip.lookup(candidate);
      if (!geo) {
        return empty;
      }
      return {
        city: geo.city || null,
        region: geo.region || null,
        country: geo.country || null,
      };
    } catch {
      return empty;
    }
  }

  private parseUserAgent(userAgent?: string): {
    deviceType: string;
    os: string;
  } {
    const ua = (userAgent ?? '').toLowerCase();

    if (!ua) {
      return { deviceType: 'desconocido', os: 'desconocido' };
    }

    let os = 'otro';
    if (/iphone|ipad|ipod/.test(ua)) os = 'ios';
    else if (/android/.test(ua)) os = 'android';
    else if (/windows/.test(ua)) os = 'windows';
    else if (/mac os x|macintosh/.test(ua)) os = 'macos';
    else if (/cros/.test(ua)) os = 'chromeos';
    else if (/linux/.test(ua)) os = 'linux';

    let deviceType = 'desktop';
    if (
      /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slurp|curl|wget|python-requests|headless/.test(
        ua,
      )
    ) {
      deviceType = 'bot';
    } else if (
      /ipad|tablet|kindle|silk|playbook/.test(ua) ||
      (/android/.test(ua) && !/mobile/.test(ua))
    ) {
      deviceType = 'tablet';
    } else if (
      /mobi|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)
    ) {
      deviceType = 'mobile';
    }

    return { deviceType, os };
  }

  private normalizeCode(code: string): string {
    return (code ?? '').trim().toLowerCase();
  }

  private parseDate(value: string | undefined, field: string): Date | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(
        `El parámetro ${field} no es una fecha válida`,
      );
    }
    return date;
  }
}
