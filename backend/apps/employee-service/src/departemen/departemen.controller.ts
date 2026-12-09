import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DepartemenService } from './departemen.service';

@Controller()
export class DepartemenController {
  constructor(private readonly service: DepartemenService) {}

  @MessagePattern('departemen.findAll')
  findAll() {
    return this.service.findAll();
  }

  @MessagePattern('departemen.create')
  create(@Payload() dto: { nama_departemen: string }) {
    return this.service.create(dto);
  }

  @MessagePattern('departemen.update')
  update(@Payload() p: { id: number; data: { nama_departemen?: string } }) {
    return this.service.update(p.id, p.data);
  }

  @MessagePattern('departemen.remove')
  remove(@Payload() id: number) {
    return this.service.remove(id);
  }
}