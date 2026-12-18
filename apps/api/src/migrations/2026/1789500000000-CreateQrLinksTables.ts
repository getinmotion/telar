import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateQrLinksTables1789500000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS shop`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS shop.qr_links (
        id UUID NOT NULL DEFAULT uuid_generate_v4(),
        code TEXT NOT NULL,
        destination_url TEXT NOT NULL,
        label TEXT NULL,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMPTZ NULL,
        CONSTRAINT qr_links_pkey PRIMARY KEY (id)
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS uq_qr_links_code
      ON shop.qr_links (code)
      WHERE deleted_at IS NULL
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS shop.qr_scans (
        id UUID NOT NULL DEFAULT uuid_generate_v4(),
        code TEXT NOT NULL,
        qr_link_id UUID NULL,
        scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        device_type TEXT NULL,
        os TEXT NULL,
        city TEXT NULL,
        region TEXT NULL,
        country TEXT NULL,
        CONSTRAINT qr_scans_pkey PRIMARY KEY (id),
        CONSTRAINT fk_qr_scans_qr_link FOREIGN KEY (qr_link_id)
          REFERENCES shop.qr_links (id) ON DELETE SET NULL
      )
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_qr_scans_code_scanned_at
      ON shop.qr_scans (code, scanned_at)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_qr_scans_scanned_at
      ON shop.qr_scans (scanned_at)
    `);

    await queryRunner.query(`
      INSERT INTO shop.qr_links (code, destination_url, label)
      VALUES
        ('cp26', 'https://telar.co/pasaportes/addi/cacao-para-dos', 'Addi · Cacao para dos (impreso)'),
        ('zr01', 'https://telar.co/pasaportes/addi/cacao-para-dos', 'Addi · Cacao para dos (ruta antigua)'),
        ('zr02', 'https://telar.co/pasaportes/addi/cacao-para-dos', 'Addi · Cacao para dos (ruta antigua)'),
        ('vj26', 'https://telar.co/pasaportes/addi/kit-viajero', 'Addi · Kit Viajero (impreso)'),
        ('vj01', 'https://telar.co/pasaportes/addi/kit-viajero', 'Addi · Kit Viajero (ruta antigua)'),
        ('vj02', 'https://telar.co/pasaportes/addi/kit-viajero', 'Addi · Kit Viajero (ruta antigua)')
      ON CONFLICT DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS shop.idx_qr_scans_scanned_at`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS shop.idx_qr_scans_code_scanned_at`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS shop.qr_scans`);
    await queryRunner.query(`DROP INDEX IF EXISTS shop.uq_qr_links_code`);
    await queryRunner.query(`DROP TABLE IF EXISTS shop.qr_links`);
  }
}
