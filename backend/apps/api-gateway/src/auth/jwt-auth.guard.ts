import {
  CanActivate, ExecutionContext, Inject, Injectable,
  ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtService } from '@nestjs/jwt';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    @Inject('AUTH_SERVICE') private readonly auth: ClientProxy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ditemukan');
    }

    let payload: any;
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Token tidak valid atau kedaluwarsa');
    }

    // Status akun dicek ke database, karena akun bisa dinonaktifkan setelah token terbit
    let akun: { aktif: boolean; role: string } | null;
    try {
      akun = await firstValueFrom(this.auth.send('auth.validate', payload.sub));
    } catch {
      throw new ServiceUnavailableException('Layanan autentikasi tidak tersedia');
    }
    if (!akun || !akun.aktif) {
      throw new UnauthorizedException('Akun tidak aktif');
    }

    req.user = { ...payload, role: akun.role }; // role selalu dari database
    return true;
  }
}