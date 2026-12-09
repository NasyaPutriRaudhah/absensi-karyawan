import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('role')
export class Role {
  @PrimaryGeneratedColumn() id_role: number;
  @Column({ length: 100 }) nama_role: string;
}