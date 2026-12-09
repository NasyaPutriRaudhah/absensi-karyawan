// apps/employee-service/src/karyawan/karyawan.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { In, Repository } from 'typeorm';
import { Karyawan } from '../entities/karyawan.entity';
import { CreateKaryawanDto } from './dto/create-karyawan.dto';

@Injectable()
export class KaryawanService {
  constructor(
    @InjectRepository(Karyawan) private readonly repo: Repository<Karyawan>,
  ) {}

  create(dto: CreateKaryawanDto) {
    return this.repo.save(this.repo.create(dto));
  }

  findAll() {
  return this.repo.find({
    where: { aktif: true },
    relations: { jabatan: true, departemen: true },
  });
}

  async findOne(id: number) {
    const karyawan = await this.repo.findOne({
      where: { id_karyawan: id },
      relations: { jabatan: true, departemen: true },
    });
    if (!karyawan) {
      throw new RpcException({ status: 404, message: 'Karyawan tidak ditemukan' });
    }
    return karyawan;
  }

  async update(id: number, data: Partial<CreateKaryawanDto>) {
    await this.findOne(id);
    await this.repo.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.repo.update(id, { aktif: false }); // soft delete
    return { id_karyawan: id };
  }

  async rollback(id: number) {
    await this.repo.delete(id); // hapus permanen, hanya untuk kompensasi
    return { id_karyawan: id };
  }

  findByIds(ids: number[]) {
    if (!ids.length) return [];
    return this.repo.find({
      where: { id_karyawan: In(ids) },
      relations: { jabatan: true, departemen: true },
    });
  }

  async idsByDepartemen(id_departemen: number) {
    const rows = await this.repo.find({
      where: { id_departemen, aktif: true },
      select: { id_karyawan: true },
    });
    return rows.map((r) => r.id_karyawan);
  }
}