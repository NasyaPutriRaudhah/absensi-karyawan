import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KaryawanModule } from './karyawan/karyawan.module';
import { JabatanModule } from './jabatan/jabatan.module';
import { DepartemenModule } from './departemen/departemen.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: 'apps/employee-service/.env',
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get('DB_PORT')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASS'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: false,

        extra: {
          allowPublicKeyRetrieval: true,
        }
      }),
    }),
    KaryawanModule,
    JabatanModule,
    DepartemenModule,   // pastikan TIDAK ada // di depannya
  ],
})
export class EmployeeServiceModule {}