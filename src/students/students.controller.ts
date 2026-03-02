import { Controller, Get, Post, Body, Request, UseGuards } from '@nestjs/common';
import { StudentsService } from './students.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('dashboard')
  getDashboard(@Request() req) {
    return this.studentsService.getDashboardData(req.user.id);
  }

  // ✅ TAMBAHAN: Pintu untuk ambil semua data siswa
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.studentsService.findAll();
  }

  // ✅ TAMBAHAN: Pintu untuk nyimpen siswa baru dari modal Admin
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() data: any) {
    return this.studentsService.create(data);
  }
}