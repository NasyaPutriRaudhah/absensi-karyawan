import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Departemen } from '../entities/departemen.entity';
import { DepartemenController } from './departemen.controller';
import { DepartemenService } from './departemen.service';

@Module({
  imports: [TypeOrmModule.forFeature([Departemen])],
  controllers: [DepartemenController],
  providers: [DepartemenService],
  exports: [DepartemenService],
})
export class DepartemenModule {}