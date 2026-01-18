import { Controller, Get, Post, Body, Param, Delete, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma/prisma.service';

@Controller('attendance')
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly prisma: PrismaService 
  ) {}

  // 1. Submit Absen (Dipanggil saat Siswa Scan QR)
  @UseGuards(JwtAuthGuard)
  @Post()
  async submitAttendance(@Request() req, @Body() data: { scheduleId: string, lat?: number, lng?: number }) {
    // A. Cari Profile Siswa berdasarkan User yang Login
    const userId = req.user.id;
    const student = await this.prisma.studentProfile.findUnique({
        where: { userId }
    });

    if (!student) {
        throw new ForbiddenException("Anda bukan siswa, tidak bisa absen!");
    }

    // B. Kirim ke Service
    return this.attendanceService.submitAttendance({
        studentId: student.id,
        scheduleId: data.scheduleId,
        lat: data.lat,
        lng: data.lng
    });
  }

  // 2. History Absen (Dipanggil di menu Riwayat)
  @UseGuards(JwtAuthGuard)
  @Get('history')
  async getHistory() {
    return this.attendanceService.getAttendanceHistory();
  }

  // 3. Hapus Absen (Opsional buat Admin/Guru)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.attendanceService.deleteAttendance(id);
  }
}