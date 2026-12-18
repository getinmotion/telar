import { Module, forwardRef } from '@nestjs/common';
import { DatabaseModule } from 'src/config/configOrm.module';
import { AuthModule } from '../auth/auth.module';
import { QrLinksController } from './qr-links.controller';
import { QrLinksService } from './qr-links.service';
import { qrLinksProviders } from './qr-links.providers';

@Module({
  imports: [DatabaseModule, forwardRef(() => AuthModule)],
  controllers: [QrLinksController],
  providers: [...qrLinksProviders, QrLinksService],
  exports: [QrLinksService, ...qrLinksProviders],
})
export class QrLinksModule {}
