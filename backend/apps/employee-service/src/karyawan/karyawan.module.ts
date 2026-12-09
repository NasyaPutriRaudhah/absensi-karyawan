import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Karyawan } from '../entities/karyawan.entity';
import { Jabatan } from '../entities/jabatan.entity';
import { Departemen } from '../entities/departemen.entity';
import { KaryawanService } from './karyawan.service';
import { KaryawanController } from './karyawan.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Karyawan, Jabatan, Departemen])],
  controllers: [KaryawanController],
  providers: [KaryawanService],
})
export class KaryawanModule {}