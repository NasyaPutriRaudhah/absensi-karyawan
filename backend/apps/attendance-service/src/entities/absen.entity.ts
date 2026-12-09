import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

const decimalToNumber = {
  to: (v: number | null) => v,
  from: (v: string | null) => (v === null ? null : parseFloat(v)),
};

@Entity('absen')
export class Absen {
  @PrimaryGeneratedColumn() id_absen: number;

  @Column() id_karyawan: number; // referensi ke employee-service, tanpa FK

  @Column({ type: 'date' }) tanggal: string;

  @Column({ type: 'datetime', nullable: true }) waktu_in: Date | null;
  @Column({ type: 'datetime', nullable: true }) waktu_out: Date | null;

  @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true, transformer: decimalToNumber })
  latitude: number | null;

  @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true, transformer: decimalToNumber })
  longitude: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true }) foto_bukti: string | null;
  @Column({ type: 'varchar', length: 200, nullable: true }) status_kerja: string | null;
  @Column({ type: 'text', nullable: true }) keterangan: string | null;
}