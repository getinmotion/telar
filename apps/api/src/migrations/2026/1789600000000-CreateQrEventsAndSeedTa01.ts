import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateQrEventsAndSeedTa011789600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS shop.qr_events (
        id UUID NOT NULL DEFAULT uuid_generate_v4(),
        code TEXT NOT NULL,
        qr_link_id UUID NULL,
        event_type TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CONSTRAINT qr_events_pkey PRIMARY KEY (id),
        CONSTRAINT fk_qr_events_qr_link FOREIGN KEY (qr_link_id)
          REFERENCES shop.qr_links (id) ON DELETE SET NULL
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_qr_events_code_created_at
      ON shop.qr_events (code, created_at)
    `);

    await queryRunner.query(`
      INSERT INTO shop.qr_links (code, destination_url, label)
      VALUES (
        'ta01',
        'https://telar.co/q/ta01',
        'Regalo · Aretes Cola Larga - Azul (página directa en /q/ta01)'
      )
      ON CONFLICT DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DELETE FROM shop.qr_links WHERE code = 'ta01' AND deleted_at IS NULL`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS shop.idx_qr_events_code_created_at`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS shop.qr_events`);
  }
}
