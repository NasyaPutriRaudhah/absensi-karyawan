// entities/departemen.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('departemen')
export class Departemen {
  @PrimaryGeneratedColumn() id_departemen: number;
  @Column({ length: 255 }) nama_departemen: string;
}