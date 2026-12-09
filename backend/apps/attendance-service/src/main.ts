import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AttendanceServiceModule } from './attendance-service.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AttendanceServiceModule, {
    transport: Transport.TCP,
    options: { host: '0.0.0.0', port: Number(process.env.TCP_PORT ?? 3003) },
  });
  await app.listen();
}
void bootstrap();