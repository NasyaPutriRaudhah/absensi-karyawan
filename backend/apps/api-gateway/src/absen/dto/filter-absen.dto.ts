import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional } from 'class-validator';

export class FilterAbsenDto {
  @IsOptional() @IsDateString() tanggal_mulai?: string;     // YYYY-MM-DD
  @IsOptional() @IsDateString() tanggal_selesai?: string;
  @IsOptional() @Type(() => Number) @IsInt() id_karyawan?: number;
  @IsOptional() @Type(() => Number) @IsInt() id_departemen?: number;
}