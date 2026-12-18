import { PartialType } from '@nestjs/mapped-types';
import { CreateQrLinkDto } from './create-qr-link.dto';

export class UpdateQrLinkDto extends PartialType(CreateQrLinkDto) {}
