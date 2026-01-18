import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MajorsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.major.findMany({ orderBy: { code: 'asc' } });
  }

  async create(data: any) {
    return this.prisma.major.create({
      data: {
        name: data.name,
        code: data.code.toUpperCase(), // Paksa huruf besar
      },
    });
  }

  async delete(id: string) {
    return this.prisma.major.delete({ where: { id } });
  }
}