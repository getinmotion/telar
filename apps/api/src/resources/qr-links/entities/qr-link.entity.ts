import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  BaseEntity,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity({ name: 'qr_links', schema: 'shop' })
export class QrLink extends BaseEntity {
  @ApiProperty({ description: 'ID único del enlace QR' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({
    description: 'Código corto usado en /q/:code',
    example: 'cp26',
  })
  @Column({ type: 'text' })
  code: string;

  @ApiProperty({
    description: 'URL de destino de la redirección 302',
    example: 'https://telar.co/pasaportes/addi/cacao-para-dos',
  })
  @Column({ type: 'text', name: 'destination_url' })
  destinationUrl: string;

  @ApiPropertyOptional({
    description: 'Etiqueta descriptiva del enlace',
    example: 'Addi · Cacao para dos',
  })
  @Column({ type: 'text', nullable: true })
  label: string | null;

  @ApiProperty({
    description: 'Indica si el enlace está activo',
    example: true,
  })
  @Column({ type: 'boolean', name: 'is_active', default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Fecha de creación' })
  @CreateDateColumn({ type: 'timestamp with time zone', name: 'created_at' })
  createdAt: Date;

  @ApiProperty({ description: 'Fecha de última actualización' })
  @UpdateDateColumn({ type: 'timestamp with time zone', name: 'updated_at' })
  updatedAt: Date;

  @ApiPropertyOptional({ description: 'Fecha de eliminación' })
  @DeleteDateColumn({ type: 'timestamp with time zone', name: 'deleted_at' })
  deletedAt: Date | null;
}
