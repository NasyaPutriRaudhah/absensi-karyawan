import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { KaryawanService } from './karyawan.service';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';

@Controller()
export class KaryawanController {
  constructor(private readonly service: KaryawanService) {}

  @MessagePattern('karyawan.create')
  create(@Payload() dto: CreateKaryawanDto) {
    return this.service.create(dto);
  }

  @MessagePattern('karyawan.findAll')
  findAll() {
    return this.service.findAll();
  }

  @MessagePattern('karyawan.findOne')
  findOne(@Payload() id: number) {
    return this.service.findOne(id);
  }

  @MessagePattern('karyawan.update')
  update(@Payload() p: { id: number; data: Partial<CreateKaryawanDto> }) {
    return this.service.update(p.id, p.data);
  }

  @MessagePattern('karyawan.remove')
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }

  @MessagePattern('karyawan.rollback')
  rollback(@Payload() id: number) {
    return this.service.rollback(id);
  }

  @MessagePattern('karyawan.findByIds')
  findByIds(@Payload() ids: number[]) {
    return this.service.findByIds(ids);
  }

  @MessagePattern('karyawan.idsByDepartemen')
  idsByDepartemen(@Payload() id: number) {
    return this.service.idsByDepartemen(id);
  }
}