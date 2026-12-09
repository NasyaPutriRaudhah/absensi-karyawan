import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateKaryawanDto {
  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsInt()
  id_jabatan: number;

  @IsInt()
  id_departemen: number;

  @IsOptional()
  @IsString()
  alamat?: string;
}