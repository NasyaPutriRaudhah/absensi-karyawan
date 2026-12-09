import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Repository } from 'typeorm';
import { Jabatan } from '../entities/jabatan.entity';

@Injectable()
export class JabatanService {
  constructor(@InjectRepository(Jabatan) private readonly repo: Repository<Jabatan>) {}

  findAll() {
    return this.repo.find({ order: { nama_jabatan: 'ASC' } });
  }

  create(dto: { nama_jabatan: string }) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: number, data: { nama_jabatan?: string }) {
    const row = await this.repo.findOne({ where: { id_jabatan: id } });
    if (!row) throw new RpcException({ status: 404, message: 'Jabatan tidak ditemukan' });
    return this.repo.save({ ...row, ...data });
  }

  async remove(id: number) {
    try {
      const res = await this.repo.delete(id);
      if (!res.affected) {
        throw new RpcException({ status: 404, message: 'Jabatan tidak ditemukan' });
      }
      return { id_jabatan: id };
    } catch (e: any) {
      if (e?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new RpcException({ status: 409, message: 'Jabatan masih dipakai karyawan' });
      }
      throw e;
    }
  }
}