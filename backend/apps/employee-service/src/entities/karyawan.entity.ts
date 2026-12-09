// entities/karyawan.entity.ts
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Jabatan } from './jabatan.entity';
import { Departemen } from './departemen.entity';

@Entity('karyawan')
export class Karyawan {
  @PrimaryGeneratedColumn() id_karyawan: number;
  @Column({ length: 100 }) nama: string;
  @Column() id_jabatan: number;
  @Column() id_departemen: number;
  @Column({ type: 'text', nullable: true }) alamat: string;
  @Column({ type: 'boolean', default: true }) aktif: boolean;

  @ManyToOne(() => Jabatan)
  @JoinColumn({ name: 'id_jabatan' })
  jabatan: Jabatan;

  @ManyToOne(() => Departemen)
  @JoinColumn({ name: 'id_departemen' })
  departemen: Departemen;
}