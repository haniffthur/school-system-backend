import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClassesService {
  constructor(private prisma: PrismaService) {}

async findAll() {
    return this.prisma.class.findMany({
      orderBy: { name: 'asc' },
      include: { major: true }, // <--- Include data Major biar namanya muncul
    });
  }

  async create(data: any) {
    return this.prisma.class.create({
      data: {
        name: data.name,
        grade: parseInt(data.grade),
        // Relasi ke Major (Pake ID)
        major: { connect: { id: data.majorId } }, 
      },
    });
  }
}