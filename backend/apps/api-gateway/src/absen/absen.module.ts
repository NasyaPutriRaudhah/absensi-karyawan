import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AbsenController } from './absen.controller';

@Module({
  imports: [
    ClientsModule.register([
      { name: 'ATTENDANCE_SERVICE', transport: Transport.TCP, options: { host: 'localhost', port: 3003 } },
      { name: 'EMPLOYEE_SERVICE',   transport: Transport.TCP, options: { host: 'localhost', port: 3002 } },
    ]),
  ],
  controllers: [AbsenController],
})
export class AbsenModule {}