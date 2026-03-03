import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client';

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

 async create(data: any) {
  // Mapping sederhana kalau inputnya masih angka (sebagai cadangan)
  const dayMapping: { [key: string]: DayOfWeek } = {
    '1': DayOfWeek.MONDAY,
    '2': DayOfWeek.TUESDAY,
    '3': DayOfWeek.WEDNESDAY,
    '4': DayOfWeek.THURSDAY,
    '5': DayOfWeek.FRIDAY,
    '6': DayOfWeek.SATURDAY,
    '7': DayOfWeek.SUNDAY,
  };

  // Gunakan mapping kalau inputnya angka, kalau teks langsung pakai data.dayOfWeek
  const finalDay = dayMapping[data.dayOfWeek] || (data.dayOfWeek as DayOfWeek);

  try {
    return await this.prisma.schedule.create({
      data: {
        dayOfWeek: finalDay,
        startTime: data.startTime,
        endTime: data.endTime,
        subject: { connect: { id: data.subjectId } },
        class: { connect: { id: data.classId } },
        teacher: { connect: { id: data.teacherId } },
      },
    });
  } catch (error) {
    console.error("DETAIL ERROR PRISMA:", error);
    throw new BadRequestException("Gagal simpan jadwal. Pastikan format hari benar.");
  }
}

  async findAll() {
    return this.prisma.schedule.findMany({
      include: {
        subject: true,
        class: true,
        teacher: {
          include: { user: true } // Mengambil nama guru dari tabel User
        }
      },
      orderBy: { startTime: 'asc' }
    });
  }

  async findOne(id: string) {
    return this.prisma.schedule.findUnique({
      where: { id },
      include: { subject: true, class: true, teacher: { include: { user: true } } },
    });
  }

  async remove(id: string) {
    return this.prisma.schedule.delete({ where: { id } });
  }
}