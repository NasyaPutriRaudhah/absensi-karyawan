import { Body, Controller, Get, Inject, Post, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject('AUTH_SERVICE') private readonly auth: ClientProxy,
    @Inject('EMPLOYEE_SERVICE') private readonly employee: ClientProxy,
  ) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.send('auth.login', dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: any) {
    const karyawan = await firstValueFrom(
      this.employee.send('karyawan.findOne', req.user.id_karyawan),
    );
    return {
      id_pengguna: req.user.sub,
      id_karyawan: req.user.id_karyawan,
      role: req.user.role,
      nama: karyawan.nama,
    };
  }
}