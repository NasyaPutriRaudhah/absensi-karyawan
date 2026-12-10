import {
  Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from './role.entity';

@Entity('pengguna')
export class Pengguna {
  @PrimaryGeneratedColumn() id_pengguna: number;
  @Column({ unique: true }) id_karyawan: number;   // referensi ke employee-service, tanpa FK
  @Column({ length: 100, unique: true }) username: string;
  @Column({ length: 255 }) password_akun: string;
  @Column() id_role: number;
  @Column({ type: 'boolean', default: true }) aktif: boolean;
  @CreateDateColumn() created_at: Date;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'id_role' })
  role: Role;
}