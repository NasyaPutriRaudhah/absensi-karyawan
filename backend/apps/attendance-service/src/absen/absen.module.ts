import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Absen } from '../entities/absen.entity';
import { AbsenController } from './absen.controller';
import { AbsenService } from './absen.service';

@Module({
  imports: [TypeOrmModule.forFeature([Absen])],
  controllers: [AbsenController],
  providers: [AbsenService],
})
export class AbsenModule {}