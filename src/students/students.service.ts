import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client'; // ✅ Import Enum

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  // Dashboard Siswa Logic
  async getDashboardData(userId: string) {
    // 1. Ambil Profil Siswa
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId },
      include: { class: true, user: true }
    });

    if (!student || !student.classId) {
      return { 
        studentName: student?.user?.name || "User",
        className: "Belum Masuk Kelas",
        schedules: [] 
      };
    }

    // 2. Tentukan Hari Ini (Mapping JS Date ke Prisma Enum)
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayIndex = new Date().getDay();
    const todayEnum = days[todayIndex] as DayOfWeek;

    // 3. Ambil Jadwal Kelas Hari Ini
    const schedules = await this.prisma.schedule.findMany({
      where: {
        classId: student.classId,
        dayOfWeek: todayEnum, // ✅ Filter Hari Ini
      },
      include: {
        subject: true,
        // Cek apakah siswa ini sudah absen di jadwal ini
        attendances: {
            where: { studentId: student.id }
        }
      },
      orderBy: { startTime: 'asc' },
    });

    // 4. Format Data
    const formattedSchedules = schedules.map(s => {
        const isPresent = s.attendances.length > 0;
        
        return {
            id: s.id,
            subject: s.subject.name,
            time: `${s.startTime} - ${s.endTime}`,
            room: "Ruang Kelas",
            status: isPresent ? 'present' : 'upcoming',
        };
    });

    return {
        studentName: student.user.name,
        // ✅ SUDAH DIPERBAIKI: Pakai tanda tanya (?) biar gak error kalau class null
        className: student.class?.name || "Kelas Tidak Ditemukan",
        schedules: formattedSchedules
    };
  }

  // --- CRUD Standar (Opsional kalau mau dipakai admin) ---
  
  async findAll() {
    return this.prisma.studentProfile.findMany({
      include: { user: true, class: true }
    });
  }

  async create(data: any) {
    // Logic create profile manual (biasanya otomatis pas register user)
    return this.prisma.studentProfile.create({
        data: {
            userId: data.userId,
            classId: data.classId,
            // ... field lain
        }
    })
  }
}