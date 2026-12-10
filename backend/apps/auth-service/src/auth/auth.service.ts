import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RpcException } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Pengguna } from '../entities/pengguna.entity';
import { Role } from '../entities/role.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Pengguna) private readonly penggunaRepo: Repository<Pengguna>,
    @InjectRepository(Role) private readonly roleRepo: Repository<Role>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: { username: string; password: string }) {
    const user = await this.penggunaRepo.findOne({
      where: { username: dto.username },
      relations: { role: true },
    });
    const valid = user ? await bcrypt.compare(dto.password, user.password_akun) : false;

    // pesan sengaja sama untuk username salah dan password salah
    if (!user || !valid) {
      throw new RpcException({ status: 401, message: 'Username atau password salah' });
    }

    if (!user.aktif) {
      throw new RpcException({ status: 403, message: 'Akun tidak aktif. Hubungi HRD.' });
    }

    const payload = {
      sub: user.id_pengguna,
      id_karyawan: user.id_karyawan,
      role: user.role.nama_role,
    };
    return {
      access_token: await this.jwt.signAsync(payload),
      user: {
        id_pengguna: user.id_pengguna,
        id_karyawan: user.id_karyawan,
        username: user.username,
        role: user.role.nama_role,
      },
    };
  }

  async register(dto: { id_karyawan: number; username: string; password: string; id_role: number }) {
    const role = await this.roleRepo.findOne({ where: { id_role: dto.id_role } });
    if (!role) throw new RpcException({ status: 400, message: 'Role tidak ditemukan' });

    const exist = await this.penggunaRepo.findOne({
      where: [{ username: dto.username }, { id_karyawan: dto.id_karyawan }],
    });
    if (exist) {
      throw new RpcException({ status: 409, message: 'Username atau karyawan sudah punya akun' });
    }

    const password_akun = await bcrypt.hash(dto.password, 10);
    const saved = await this.penggunaRepo.save(
      this.penggunaRepo.create({
        id_karyawan: dto.id_karyawan,
        username: dto.username,
        password_akun,
        id_role: dto.id_role,
      }),
    );
    return { id_pengguna: saved.id_pengguna, id_karyawan: saved.id_karyawan, username: saved.username };
  }

  async roles() {
    return this.roleRepo.find({
      order: { id_role: 'ASC' },
    });
  }

  async validate(id_pengguna: number) {
  const user = await this.penggunaRepo.findOne({
    where: { id_pengguna },
    relations: { role: true },
  });
  if (!user) return null;
  return { aktif: user.aktif, role: user.role.nama_role };
}

async setAktif(dto: { id_karyawan: number; aktif: boolean }) {
  const res = await this.penggunaRepo.update(
    { id_karyawan: dto.id_karyawan },
    { aktif: dto.aktif },
  );
  return { id_karyawan: dto.id_karyawan, aktif: dto.aktif, diubah: res.affected ?? 0 };
}
}