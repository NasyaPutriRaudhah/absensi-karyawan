import {
  BadRequestException, Body, Controller, Get, Inject, Post, Query, Req,
  UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CheckInDto } from './dto/check-in.dto';
import { FilterAbsenDto } from './dto/filter-absen.dto';
import { ForbiddenException, NotFoundException, Param, ParseIntPipe, StreamableFile } from '@nestjs/common';
import { createReadStream, existsSync } from 'fs';
import { extname, resolve, sep } from 'path';

@Controller('absen')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AbsenController {
  constructor(
    @Inject('ATTENDANCE_SERVICE') private readonly attendance: ClientProxy,
    @Inject('EMPLOYEE_SERVICE') private readonly employee: ClientProxy,
  ) {}

  // --- Untuk karyawan yang sedang login ---

  @Post('check-in')
  @UseInterceptors(
    FileInterceptor('foto', {
      storage: diskStorage({
        destination: './uploads/absen',
        filename: (_req, file, cb) => {
          const ext = file.mimetype === 'image/png' ? '.png' : '.jpg';
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
      fileFilter: (_req, file, cb) => {
        if (!['image/jpeg', 'image/png'].includes(file.mimetype)) {
          return cb(new BadRequestException('Foto harus berformat JPG atau PNG'), false);
        }
        cb(null, true);
      },
    }),
  )
  async checkIn(
    @Req() req: any,
    @UploadedFile() foto: Express.Multer.File,
    @Body() dto: CheckInDto,
  ) {
    if (!foto) throw new BadRequestException('Foto bukti wajib diunggah');

    try {
      return await firstValueFrom(
        this.attendance.send('absen.checkIn', {
          id_karyawan: req.user.id_karyawan,   // dari token, bukan dari body
          foto_bukti: `absen/${foto.filename}`,
          ...dto,
        }),
      );
    } catch (err) {
      await unlink(foto.path).catch(() => undefined); // jangan sisakan foto yatim
      throw err;
    }
  }

  @Post('check-out')
  checkOut(@Req() req: any) {
    return this.attendance.send('absen.checkOut', req.user.id_karyawan);
  }

  @Get('hari-ini')
  hariIni(@Req() req: any) {
    return this.attendance.send('absen.hariIni', req.user.id_karyawan);
  }

  @Get('saya')
  saya(@Req() req: any, @Query() q: FilterAbsenDto) {
    return this.attendance.send('absen.find', {
      id_karyawan: req.user.id_karyawan,       // selalu milik sendiri
      tanggal_mulai: q.tanggal_mulai,
      tanggal_selesai: q.tanggal_selesai,
    });
  }

  @Get(':id/foto')
async foto(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
  const absen = await firstValueFrom(this.attendance.send('absen.findOne', id));
  if (!absen) throw new NotFoundException('Absensi tidak ditemukan');

  const boleh = req.user.role === 'HRD' || absen.id_karyawan === req.user.id_karyawan;
  if (!boleh) throw new ForbiddenException('Akses ditolak');
  if (!absen.foto_bukti) throw new NotFoundException('Foto tidak tersedia');

  // Pastikan file benar-benar berada di dalam folder uploads
  const root = resolve(process.cwd(), 'uploads');
  const file = resolve(root, absen.foto_bukti);
  if (!file.startsWith(root + sep) || !existsSync(file)) {
    throw new NotFoundException('Foto tidak ditemukan');
  }

  const type = extname(file).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
  return new StreamableFile(createReadStream(file), { type });
}

  // --- Monitoring (HRD, view only) ---

  @Get()
  @Roles('HRD')
  async semua(@Query() q: FilterAbsenDto) {
    // Filter departemen harus diselesaikan di employee-service dulu
    let ids: number[] | undefined;
    if (q.id_departemen) {
      ids = await firstValueFrom(
        this.employee.send('karyawan.idsByDepartemen', q.id_departemen),
      );
      if (q.id_karyawan && !ids!.includes(q.id_karyawan)) return [];
    }

    const absen: any[] = await firstValueFrom(
      this.attendance.send('absen.find', {
        id_karyawan: q.id_karyawan,
        ids,
        tanggal_mulai: q.tanggal_mulai,
        tanggal_selesai: q.tanggal_selesai,
      }),
    );
    if (!absen.length) return [];

    // Pengganti JOIN: ambil data karyawan lalu gabungkan di sini
    const uniqueIds = [...new Set(absen.map((a) => a.id_karyawan))];
    const karyawan: any[] = await firstValueFrom(
      this.employee.send('karyawan.findByIds', uniqueIds),
    );
    const byId = new Map(karyawan.map((k) => [k.id_karyawan, k]));

    return absen.map((a) => ({
      ...a,
      karyawan: byId.get(a.id_karyawan) ?? null,
    }));
  }
}