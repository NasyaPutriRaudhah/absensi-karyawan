import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { JabatanService } from './jabatan.service';

@Controller()
export class JabatanController {
  constructor(private readonly service: JabatanService) {}

  @MessagePattern('jabatan.findAll')
  findAll() {
    return this.service.findAll();
  }

  @MessagePattern('jabatan.create')
  create(@Payload() dto: { nama_jabatan: string }) {
    return this.service.create(dto);
  }

  @MessagePattern('jabatan.update')
  update(@Payload() p: { id: number; data: { nama_jabatan?: string } }) {
    return this.service.update(p.id, p.data);
  }

  @MessagePattern('jabatan.remove')
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}