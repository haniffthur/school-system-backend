import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  // 1. Submit Absensi (Logic Scan QR)
  async submitAttendance(data: any) {
    // Di sini nanti kita bisa tambah validasi:
    // - Cek apakah siswa sudah absen hari ini?
    // - Cek apakah QR code valid?
    
    return this.prisma.attendance.create({
      data: {
        status: 'PRESENT', 
        scannedAt: new Date(), 
        student: { connect: { id: data.studentId } },
        schedule: { connect: { id: data.scheduleId } }, // Pastikan Schedule ID dikirim dari Frontend
        lat: data.lat ? parseFloat(data.lat) : null,
        lng: data.lng ? parseFloat(data.lng) : null,
      },
    });
  }

  // 2. Lihat Riwayat Absensi
  async getAttendanceHistory() {
    return this.prisma.attendance.findMany({
      orderBy: { scannedAt: 'desc' },
      include: {
        student: { include: { user: true, class: true } },
        schedule: { include: { subject: true } },
      },
    });
  }

  // 3. Hapus Absensi
  async deleteAttendance(id: string) {
    return this.prisma.attendance.delete({
      where: { id },
    });
  }
}