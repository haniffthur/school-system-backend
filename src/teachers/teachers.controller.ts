import { Controller, Get, Post, Delete, Body, Param, Request, UseGuards } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('dashboard')
  getDashboard(@Request() req) {
    return this.teachersService.getDashboardData(req.user.id);
  }

  // ✅ Pintu untuk ambil semua data guru
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.teachersService.findAll();
  }

  // ✅ Pintu untuk simpan guru baru
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() data: any) {
    return this.teachersService.create(data);
  }

  // ✅ Pintu untuk hapus guru
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.teachersService.remove(id);
  }
}