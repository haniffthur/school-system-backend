import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client'; // Import Enum dari Prisma

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  async getDashboardData(userId: string) {
    // 1. Cari Profile Guru dari User ID
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { userId },
    });

    if (!teacher) {
      return { 
        stats: { totalClasses: 0, totalStudents: 0, hours: 0 }, 
        schedules: [] 
      };
    }

    // 2. Tentukan Hari Ini (Mapping JS Date ke Prisma Enum)
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayIndex = new Date().getDay(); 
    const todayEnum = days[todayIndex] as DayOfWeek; 

    // 3. Ambil Jadwal Hari Ini
    const schedules = await this.prisma.schedule.findMany({
      where: {
        teacherId: teacher.id,
        dayOfWeek: todayEnum, // Filter sesuai hari ini
      },
      include: {
        subject: true,
        class: {
            include: { 
                // Hitung jumlah siswa di kelas tersebut
                _count: { select: { students: true } } 
            }
        },
      },
      orderBy: { startTime: 'asc' },
    });

    // 4. Hitung Statistik Global (Bukan cuma hari ini)
    const totalClassesCount = await this.prisma.schedule.groupBy({
        by: ['classId'],
        where: { teacherId: teacher.id },
    });

    // Hitung total jam mengajar (semua hari)
    const allSchedules = await this.prisma.schedule.findMany({
        where: { teacherId: teacher.id }
    });
    // Asumsi durasi pelajaran sederhana (bisa diperbaiki nanti dengan hitung selisih jam)
    const totalHours = allSchedules.length * 2; 

    // 5. Format Data untuk Frontend
    const formattedSchedules = schedules.map(s => ({
        id: s.id,
        subject: s.subject.name,
        class: s.class.name,
        time: `${s.startTime} - ${s.endTime}`,
        room: "Lab Komputer", // Bisa ditambah field room di schema nanti
        status: "active", // Logic cek jam bisa ditambah disini
        studentsCount: s.class._count.students
    }));

    return {
        stats: {
            totalClasses: totalClassesCount.length,
            totalStudents: 0, // Query total siswa unik agak berat, kita 0-kan dulu atau hitung nanti
            hours: totalHours,
        },
        schedules: formattedSchedules
    };
  }
}