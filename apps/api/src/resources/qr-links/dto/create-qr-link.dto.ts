import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateQrLinkDto {
  @ApiProperty({ description: 'Código corto', example: 'cp26', maxLength: 40 })
  @IsString({ message: 'El código debe ser una cadena de texto' })
  @IsNotEmpty({ message: 'El código es obligatorio' })
  @MaxLength(40, { message: 'El código no puede exceder 40 caracteres' })
  @Matches(/^[A-Za-z0-9_-]+$/, {
    message:
      'El código solo puede contener letras, números, guiones y guiones bajos',
  })
  code: string;

  @ApiProperty({
    description: 'URL de destino',
    example: 'https://telar.co/pasaportes/addi/cacao-para-dos',
  })
  @IsUrl(
    { require_protocol: true, protocols: ['http', 'https'] },
    { message: 'La URL de destino debe ser una URL válida con http o https' },
  )
  destinationUrl: string;

  @ApiPropertyOptional({
    description: 'Etiqueta descriptiva',
    example: 'Addi · Cacao para dos',
  })
  @IsOptional()
  @IsString({ message: 'La etiqueta debe ser una cadena de texto' })
  @MaxLength(255, { message: 'La etiqueta no puede exceder 255 caracteres' })
  label?: string;

  @ApiPropertyOptional({ description: 'Estado activo', example: true })
  @IsOptional()
  @IsBoolean({ message: 'El estado activo debe ser booleano' })
  isActive?: boolean;
}
