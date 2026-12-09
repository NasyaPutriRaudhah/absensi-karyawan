import { PartialType } from '@nestjs/mapped-types';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateJabatanDto {
  @IsString() @IsNotEmpty() nama_jabatan: string;
}
export class UpdateJabatanDto extends PartialType(CreateJabatanDto) {}

export class CreateDepartemenDto {
  @IsString() @IsNotEmpty() nama_departemen: string;
}
export class UpdateDepartemenDto extends PartialType(CreateDepartemenDto) {}