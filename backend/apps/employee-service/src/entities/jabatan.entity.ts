// entities/jabatan.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('jabatan')
export class Jabatan {
  @PrimaryGeneratedColumn() id_jabatan: number;
  @Column({ length: 255 }) nama_jabatan: string;
}