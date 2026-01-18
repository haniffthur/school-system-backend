import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DayOfWeek } from '@prisma/client'; 

@Injectable()
export class SchedulesService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.schedule.create({
      data: {
        // ✅ Pakai Enum DayOfWeek (Jangan parseInt)
        dayOfWeek: data.dayOfWeek as DayOfWeek, 
        
        startTime: data.startTime,
        endTime: data.endTime,
        subject: { connect: { id: data.subjectId } },
        class: { connect: { id: data.classId } },
        teacher: { connect: { id: data.teacherId } },
      },
    });
  }

  async findAll() {
    return this.prisma.schedule.findMany({
      include: { subject: true, class: true, teacher: { include: { user: true } } },
    });
  }

  async findOne(id: string) {
    return this.prisma.schedule.findUnique({
      where: { id },
      include: { subject: true, class: true, teacher: true },
    });
  }

  async remove(id: string) { // ✅ Function ini dipanggil controller
    return this.prisma.schedule.delete({
      where: { id },
    });
  }
}