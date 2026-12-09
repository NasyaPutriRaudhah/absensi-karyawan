import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { Between, FindOptionsWhere, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { Absen } from '../entities/absen.entity';

export interface CheckInPayload {
  id_karyawan: number;
  foto_bukti: string;
  latitude?: number;
  longitude?: number;
  status_kerja?: string;
  keterangan?: string;
}

export interface FilterPayload {
  id_karyawan?: number;
  ids?: number[];
  tanggal_mulai?: string;
  tanggal_selesai?: string;
}

@Injectable()
export class AbsenService {
  constructor(@InjectRepository(Absen) private readonly repo: Repository<Absen>) {}

  // tanggal lokal server (YYYY-MM-DD), bukan UTC
  private tanggalHariIni(d = new Date()) {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  async checkIn(dto: CheckInPayload) {
    const tanggal = this.tanggalHariIni();
    const exist = await this.repo.findOne({ where: { id_karyawan: dto.id_karyawan, tanggal } });
    if (exist) {
      throw new RpcException({ status: 409, message: 'Sudah absen masuk hari ini' });
    }
    try {
      return await this.repo.save(
        this.repo.create({
          id_karyawan: dto.id_karyawan,
          tanggal,
          waktu_in: new Date(),
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          foto_bukti: dto.foto_bukti,
          status_kerja: dto.status_kerja ?? 'WFH',
          keterangan: dto.keterangan ?? null,
        }),
      );
    } catch (e: any) {
      if (e?.code === 'ER_DUP_ENTRY') {
        throw new RpcException({ status: 409, message: 'Sudah absen masuk hari ini' });
      }
      throw e;
    }
  }

  async checkOut(id_karyawan: number) {
    const tanggal = this.tanggalHariIni();
    const rec = await this.repo.findOne({ where: { id_karyawan, tanggal } });
    if (!rec || !rec.waktu_in) {
      throw new RpcException({ status: 400, message: 'Belum absen masuk hari ini' });
    }
    if (rec.waktu_out) {
      throw new RpcException({ status: 409, message: 'Sudah absen keluar hari ini' });
    }
    rec.waktu_out = new Date();
    return this.repo.save(rec);
  }

  async hariIni(id_karyawan: number) {
    const tanggal = this.tanggalHariIni();
    const absen = await this.repo.findOne({ where: { id_karyawan, tanggal } });
    return { tanggal, absen };
  }

  async find(f: FilterPayload) {
    if (f.ids && f.ids.length === 0) return [];

    const where: FindOptionsWhere<Absen> = {};
    if (f.id_karyawan) where.id_karyawan = f.id_karyawan;
    else if (f.ids) where.id_karyawan = In(f.ids);

    if (f.tanggal_mulai && f.tanggal_selesai) {
      where.tanggal = Between(f.tanggal_mulai, f.tanggal_selesai);
    } else if (f.tanggal_mulai) {
      where.tanggal = MoreThanOrEqual(f.tanggal_mulai);
    } else if (f.tanggal_selesai) {
      where.tanggal = LessThanOrEqual(f.tanggal_selesai);
    }

    return this.repo.find({ where, order: { tanggal: 'DESC', id_absen: 'DESC' } });
  }
}