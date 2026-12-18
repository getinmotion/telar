import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  BaseEntity,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ name: 'qr_scans', schema: 'shop' })
export class QrScan extends BaseEntity {
  @ApiProperty({ description: 'ID único del escaneo' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Código escaneado', example: 'cp26' })
  @Column({ type: 'text' })
  code: string;

  @ApiPropertyOptional({ description: 'ID del enlace QR asociado' })
  @Column({ type: 'uuid', name: 'qr_link_id', nullable: true })
  qrLinkId: string | null;

  @ApiProperty({ description: 'Fecha y hora del escaneo' })
  @CreateDateColumn({ type: 'timestamp with time zone', name: 'scanned_at' })
  scannedAt: Date;

  @ApiPropertyOptional({
    description: 'Tipo de dispositivo',
    example: 'mobile',
  })
  @Column({ type: 'text', name: 'device_type', nullable: true })
  deviceType: string | null;

  @ApiPropertyOptional({ description: 'Sistema operativo', example: 'ios' })
  @Column({ type: 'text', nullable: true })
  os: string | null;

  @ApiPropertyOptional({ description: 'Ciudad aproximada', example: 'Bogota' })
  @Column({ type: 'text', nullable: true })
  city: string | null;

  @ApiPropertyOptional({ description: 'Región aproximada', example: 'DC' })
  @Column({ type: 'text', nullable: true })
  region: string | null;

  @ApiPropertyOptional({ description: 'País aproximado', example: 'CO' })
  @Column({ type: 'text', nullable: true })
  country: string | null;
}
