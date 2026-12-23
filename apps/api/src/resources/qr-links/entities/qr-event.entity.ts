import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  BaseEntity,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ name: 'qr_events', schema: 'shop' })
export class QrEvent extends BaseEntity {
  @ApiProperty({ description: 'ID único del evento' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Código QR de la página', example: 'ta01' })
  @Column({ type: 'text' })
  code: string;

  @ApiPropertyOptional({ description: 'ID del enlace QR asociado' })
  @Column({ type: 'uuid', name: 'qr_link_id', nullable: true })
  qrLinkId: string | null;

  @ApiProperty({ description: 'Tipo de evento', example: 'product_click' })
  @Column({ type: 'text', name: 'event_type' })
  eventType: string;

  @ApiProperty({ description: 'Fecha y hora del evento' })
  @CreateDateColumn({ type: 'timestamp with time zone', name: 'created_at' })
  createdAt: Date;
}
