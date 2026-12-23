import { DataSource } from 'typeorm';
import { QrLink } from './entities/qr-link.entity';
import { QrScan } from './entities/qr-scan.entity';
import { QrEvent } from './entities/qr-event.entity';

export const qrLinksProviders = [
  {
    provide: 'QR_LINKS_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(QrLink),
    inject: ['DATA_SOURCE'],
  },
  {
    provide: 'QR_SCANS_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(QrScan),
    inject: ['DATA_SOURCE'],
  },
  {
    provide: 'QR_EVENTS_REPOSITORY',
    useFactory: (dataSource: DataSource) => dataSource.getRepository(QrEvent),
    inject: ['DATA_SOURCE'],
  },
];
