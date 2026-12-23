import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { QrLinksService } from './qr-links.service';
import { QrLink } from './entities/qr-link.entity';
import { CreateQrLinkDto } from './dto/create-qr-link.dto';
import { UpdateQrLinkDto } from './dto/update-qr-link.dto';

const QR_ADMIN_ROLES = ['admin', 'super_admin', 'supervisor', 'admin_global'];

@ApiTags('qr-links')
@Controller('qr-links')
export class QrLinksController {
  constructor(private readonly qrLinksService: QrLinksService) {}

  @Get('r/:code')
  @ApiOperation({
    summary: 'Redirigir un código QR (público)',
    description:
      'Resuelve el código corto, registra el escaneo sin almacenar la IP y responde con una redirección 302 al destino configurado.',
  })
  @ApiParam({ name: 'code', description: 'Código corto', example: 'cp26' })
  @ApiResponse({
    status: 302,
    description: 'Redirección al destino o a la página de respaldo',
  })
  async redirect(
    @Param('code') code: string,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const destination = await this.qrLinksService.resolveAndTrack(code, {
      userAgent: req.headers['user-agent'],
      forwardedFor: req.headers['x-forwarded-for'],
      remoteAddress: req.socket?.remoteAddress,
    });

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.redirect(HttpStatus.FOUND, destination);
  }

  @Post('scan/:code')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary:
      'Registrar la visita a una página de QR servida directamente (público)',
    description:
      'Para códigos cuya página se sirve en la misma URL corta sin redirección (por ejemplo ta01). Registra el escaneo sin almacenar la IP. Ignora códigos inexistentes.',
  })
  @ApiParam({ name: 'code', description: 'Código corto', example: 'ta01' })
  @ApiResponse({ status: 204, description: 'Visita registrada' })
  async registerPageView(
    @Param('code') code: string,
    @Req() req: Request,
  ): Promise<void> {
    await this.qrLinksService.registerPageView(code, {
      userAgent: req.headers['user-agent'],
      forwardedFor: req.headers['x-forwarded-for'],
      remoteAddress: req.socket?.remoteAddress,
    });
  }

  @Post('events/:code/:eventType')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Registrar un clic agregado en una página de QR (público)',
    description:
      'Guarda solo código, tipo de evento y fecha. Sin datos personales. Ignora códigos inexistentes.',
  })
  @ApiParam({ name: 'code', description: 'Código corto', example: 'ta01' })
  @ApiParam({
    name: 'eventType',
    description: 'Tipo de evento',
    example: 'product_click',
  })
  @ApiResponse({ status: 204, description: 'Evento registrado' })
  @ApiResponse({ status: 400, description: 'Tipo de evento inválido' })
  async registerEvent(
    @Param('code') code: string,
    @Param('eventType') eventType: string,
  ): Promise<void> {
    await this.qrLinksService.registerEvent(code, eventType);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Métricas de escaneos de QR' })
  @ApiQuery({
    name: 'from',
    required: false,
    description: 'Fecha inicial ISO (inclusive)',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    description: 'Fecha final ISO (exclusiva)',
  })
  @ApiResponse({
    status: 200,
    description: 'Totales, por día, por código, por dispositivo y por ciudad',
  })
  async getStats(@Query('from') from?: string, @Query('to') to?: string) {
    return this.qrLinksService.getStats(from, to);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Listar enlaces QR con su número de escaneos' })
  @ApiResponse({ status: 200, type: [QrLink] })
  async getAll() {
    return this.qrLinksService.getAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Obtener un enlace QR por ID' })
  @ApiParam({ name: 'id', description: 'ID del enlace QR' })
  @ApiResponse({ status: 200, type: QrLink })
  @ApiResponse({ status: 404, description: 'Enlace QR no encontrado' })
  async getById(@Param('id') id: string): Promise<QrLink> {
    return this.qrLinksService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Crear enlace QR' })
  @ApiResponse({ status: 201, type: QrLink })
  @ApiResponse({ status: 409, description: 'El código ya existe' })
  async create(@Body() createDto: CreateQrLinkDto): Promise<QrLink> {
    return this.qrLinksService.create(createDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Actualizar destino, etiqueta o estado de un enlace QR',
  })
  @ApiParam({ name: 'id', description: 'ID del enlace QR' })
  @ApiResponse({ status: 200, type: QrLink })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateQrLinkDto,
  ): Promise<QrLink> {
    return this.qrLinksService.update(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(...QR_ADMIN_ROLES)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Eliminar enlace QR (soft delete)' })
  @ApiParam({ name: 'id', description: 'ID del enlace QR' })
  @ApiResponse({ status: 200, description: 'Enlace QR eliminado' })
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return this.qrLinksService.delete(id);
  }
}
