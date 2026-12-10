import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { join } from 'path';
import { AbsenModule } from './absen/absen.module';
import { AuthClientModule } from './auth/auth-client.module';
import { AuthModule } from './auth/auth.module';
import { KaryawanModule } from './karyawan/karyawan.module';
import { ReferensiModule } from './referensi/referensi.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(process.cwd(), 'apps', 'api-gateway', '.env'),
        join(process.cwd(), '.env'),
      ],
    }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
      }),
    }),
    AuthClientModule,
    AuthModule,
    KaryawanModule,
    AbsenModule,
    ReferensiModule,
  ],
})
export class ApiGatewayModule {}