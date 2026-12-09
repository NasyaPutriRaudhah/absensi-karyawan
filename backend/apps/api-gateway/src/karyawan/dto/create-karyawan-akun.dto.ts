import { IsInt, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { CreateKaryawanDto } from './create-karyawan.dto';

export class CreateKaryawanAkunDto extends CreateKaryawanDto {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsInt()
  id_role: number;
}