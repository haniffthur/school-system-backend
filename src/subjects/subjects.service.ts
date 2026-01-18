import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SubjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll() { return this.prisma.subject.findMany({ orderBy: { name: 'asc' } }); }

  async create(data: any) {
    return this.prisma.subject.create({
      data: { name: data.name, code: data.code.toUpperCase() },
    });
  }

  async delete(id: string) { return this.prisma.subject.delete({ where: { id } }); }
}