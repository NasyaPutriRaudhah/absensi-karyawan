import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { Departemen } from '../entities/departemen.entity';

@Injectable()
export class DepartemenService {
  constructor(@InjectRepository(Departemen) private readonly repo: Repository<Departemen>) {}

  findAll() {
    return this.repo.find({ order: { nama_departemen: 'ASC' } });
  }

  create(dto: { nama_departemen: string }) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, data: { nama_departemen?: string }) {
    const row = await this.repo.findOne({ where: { id_departemen: id } });
    if (!row) throw new RpcException({ status: 404, message: 'Departemen tidak ditemukan' });
    return this.repo.save({ ...row, ...data });
  }

  async remove(id: number) {
    try {
      const res = await this.repo.delete(id);
      if (!res.affected) {
        throw new RpcException({ status: 404, message: 'Departemen tidak ditemukan' });
      }
      return { id_departemen: id };
    } catch (e: any) {
      if (e?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new RpcException({ status: 409, message: 'Departemen masih dipakai karyawan' });
      }
      throw e;
    }
  }
}