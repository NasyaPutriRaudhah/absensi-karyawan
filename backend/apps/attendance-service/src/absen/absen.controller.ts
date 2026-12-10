import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AbsenService } from './absen.service';
import type { CheckInPayload, FilterPayload } from './absen.service';

@Controller()
export class AbsenController {
  constructor(private readonly service: AbsenService) {}

  @MessagePattern('absen.checkIn')
  checkIn(@Payload() dto: CheckInPayload) {
    return this.service.checkIn(dto);
  }

  @MessagePattern('absen.checkOut')
  checkOut(@Payload() id_karyawan: number) {
    return this.service.checkOut(id_karyawan);
  }

  @MessagePattern('absen.hariIni')
  hariIni(@Payload() id_karyawan: number) {
    return this.service.hariIni(id_karyawan);
  }

  @MessagePattern('absen.find')
  find(@Payload() filter: FilterPayload) {
    return this.service.find(filter);
  }

  @MessagePattern('absen.findOne')
findOne(@Payload() id_absen: number) {
  return this.service.findOne(id_absen);
}
}