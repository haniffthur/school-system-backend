import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client'; 
import * as bcrypt from 'bcrypt'; // ✅ WAJIB IMPORT BCRYPT UNTUK HASH PASSWORD

@Injectable()
export class TeachersService {
  constructor(private prisma: PrismaService) {}

  // ----------------------------------------------------
  // 1. DASHBOARD LOGIC (Sudah ada sebelumnya)
  // ----------------------------------------------------
  async getDashboardData(userId: string) {
    const teacher = await this.prisma.teacherProfile.findUnique({
      where: { userId },
    });

    if (!teacher) {
      return { 
        stats: { totalClasses: 0, totalStudents: 0, hours: 0 }, 
        schedules: [] 
      };
    }

    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const todayIndex = new Date().getDay(); 
    const todayEnum = days[todayIndex] as DayOfWeek; 

    const schedules = await this.prisma.schedule.findMany({
      where: {
        teacherId: teacher.id,
        dayOfWeek: todayEnum, 
      },
      include: {
        subject: true,
        class: {
            include: { 
                _count: { select: { students: true } } 
            }
        },
      },
      orderBy: { startTime: 'asc' },
    });

    const totalClassesCount = await this.prisma.schedule.groupBy({
        by: ['classId'],
        where: { teacherId: teacher.id },
    });

    const allSchedules = await this.prisma.schedule.findMany({
        where: { teacherId: teacher.id }
    });
    const totalHours = allSchedules.length * 2; 

    const formattedSchedules = schedules.map(s => ({
        id: s.id,
        startTime: s.startTime, // Kirim aslinya agar frontend bisa olah
        endTime: s.endTime,
        // Pastikan 'subject' dan 'class' tetap dikirim sebagai OBJEK agar .name bisa dibaca
        subject: {
            name: s.subject.name
        },
        class: {
          name: s.class.name
        },
        room: "Lab Komputer", 
        status: "active", 
        studentsCount: s.class._count.students
    }));

    return {
        stats: {
            totalClasses: totalClassesCount.length,
            totalStudents: 0, 
            hours: totalHours,
            presentToday: 0 // Tambahkan ini agar dashboard tidak 0/error
        },
        schedules: formattedSchedules
    };
  }

  // ----------------------------------------------------
  // 2. CRUD LOGIC (FUNGSI YANG HILANG & BIKIN ERROR)
  // ----------------------------------------------------

  // Mengambil semua data guru
  async findAll() {
    return this.prisma.teacherProfile.findMany({
      include: { user: true }
    });
  }

  // Membuat guru baru (Hash password & Relasi)
  async create(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        code: data.nip, 
        role: 'TEACHER', 
        teacherProfile: {
          create: {} 
        }
      },
      include: { teacherProfile: true }
    });
  }

  // Menghapus data guru
  async remove(profileId: string) {
    const profile = await this.prisma.teacherProfile.findUnique({
      where: { id: profileId }
    });
    
    if (profile) {
      return this.prisma.user.delete({
        where: { id: profile.userId }
      });
    }
  }
}