import {
  Body, Controller, Delete, Get, Inject, Param, ParseIntPipe, Patch, Post, UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import {
  CreateDepartemenDto, CreateJabatanDto, UpdateDepartemenDto, UpdateJabatanDto,
} from './dto/referensi.dto';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('HRD')
export class ReferensiController {
  constructor(
    @Inject('EMPLOYEE_SERVICE') private readonly employee: ClientProxy,
    @Inject('AUTH_SERVICE') private readonly auth: ClientProxy,
  ) {}

  // --- Jabatan ---
  @Get('jabatan')
  jabatanList() {
    return this.employee.send('jabatan.findAll', {});
  }

  @Post('jabatan')
  jabatanCreate(@Body() dto: CreateJabatanDto) {
    return this.employee.send('jabatan.create', dto);
  }

  @Patch('jabatan/:id')
  jabatanUpdate(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateJabatanDto) {
    return this.employee.send('jabatan.update', { id, data });
  }

  @Delete('jabatan/:id')
  jabatanRemove(@Param('id', ParseIntPipe) id: number) {
    return this.employee.send('jabatan.remove', id);
  }

  // --- Departemen ---
  @Get('departemen')
  departemenList() {
    return this.employee.send('departemen.findAll', {});
  }

  @Post('departemen')
  departemenCreate(@Body() dto: CreateDepartemenDto) {
    return this.employee.send('departemen.create', dto);
  }

  @Patch('departemen/:id')
  departemenUpdate(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateDepartemenDto) {
    return this.employee.send('departemen.update', { id, data });
  }

  @Delete('departemen/:id')
  departemenRemove(@Param('id', ParseIntPipe) id: number) {
    return this.employee.send('departemen.remove', id);
  }

  // --- Role (untuk dropdown form akun) ---
  @Get('role')
  roleList() {
    return this.auth.send('role.findAll', {});
  }
}