import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ReferensiController } from './referensi.controller';

@Module({
  imports: [
    ClientsModule.register([
      { name: 'EMPLOYEE_SERVICE', transport: Transport.TCP, options: { host: 'localhost', port: 3002 } },
      { name: 'AUTH_SERVICE',     transport: Transport.TCP, options: { host: 'localhost', port: 3001 } },
    ]),
  ],
  controllers: [ReferensiController],
})
export class ReferensiModule {}