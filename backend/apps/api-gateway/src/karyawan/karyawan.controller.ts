import {
  BadRequestException,
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { CreateKaryawanAkunDto } from './dto/create-karyawan-akun.dto';
import { UpdateKaryawanDto } from './dto/update-karyawan.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('karyawan')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HRD')
export class KaryawanController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private readonly employee: ClientProxy,
    @Inject('AUTH_SERVICE') private readonly auth: ClientProxy,
  ) {}

  @Get()
  findAll() {
    return this.employee.send('karyawan.findAll', {});
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.employee.send('karyawan.findOne', id);
  }

  @Post()
  async create(@Body() dto: CreateKaryawanAkunDto) {
    const { username, password, id_role, ...dataKaryawan } = dto;

    // Langkah 1: buat data karyawan di employee-service
    const karyawan = await firstValueFrom(
      this.employee.send('karyawan.create', dataKaryawan),
    );

    // Langkah 2: buat akun login di auth-service
    try {
      const akun = await firstValueFrom(
        this.auth.send('auth.register', {
          id_karyawan: karyawan.id_karyawan,
          username,
          password,
          id_role,
        }),
      );
      return { ...karyawan, akun };
    } catch (err) {
      // Kompensasi: batalkan langkah 1 (hapus permanen)
      try {
        await firstValueFrom(
          this.employee.send('karyawan.rollback', karyawan.id_karyawan),
        );
      } catch (rollbackErr) {
        console.error('Rollback gagal untuk id_karyawan', karyawan.id_karyawan, rollbackErr);
      }
      throw err; // teruskan error asli (409 / 400 / dst.) ke filter
    }
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateKaryawanDto,
  ) {
    return this.employee.send('karyawan.update', { id, data });
  }

  @Delete(':id')
async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
  if (id === req.user.id_karyawan) {
    throw new BadRequestException('Anda tidak dapat menonaktifkan akun sendiri');
  }
  // Akun login dinonaktifkan lebih dulu (aman dan bisa diulang), baru data karyawannya
  await firstValueFrom(this.auth.send('auth.setAktif', { id_karyawan: id, aktif: false }));
  return firstValueFrom(this.employee.send('karyawan.remove', id));
}
}