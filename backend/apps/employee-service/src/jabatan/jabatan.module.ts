
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Jabatan } from '../entities/jabatan.entity';
import { JabatanService } from './jabatan.service';
import { JabatanController } from './jabatan.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Jabatan]),
  ],
  providers: [JabatanService],
  controllers: [JabatanController],
  exports: [JabatanService],
})
export class JabatanModule {}
