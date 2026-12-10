import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @MessagePattern('auth.login')
  login(@Payload() dto: { username: string; password: string }) {
    return this.service.login(dto);
  }

  @MessagePattern('auth.register')
  register(@Payload() dto: { id_karyawan: number; username: string; password: string; id_role: number }) {
    return this.service.register(dto);
  }

  @MessagePattern('role.findAll')
roles() {
  return this.service.roles();
}

@MessagePattern('auth.validate')
validate(@Payload() id_pengguna: number) {
  return this.service.validate(id_pengguna);
}

@MessagePattern('auth.setAktif')
setAktif(@Payload() dto: { id_karyawan: number; aktif: boolean }) {
  return this.service.setAktif(dto);
}
}