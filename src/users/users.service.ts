import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // Ambil semua user (Urutkan Admin paling atas)
  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { role: 'asc' }, // ADMIN -> STUDENT -> TEACHER (Alphabetical order of enum)
    });
  }

  // Bikin User Baru
  async create(data: any) {
    // Hash password sebelum simpan
    const hashedPassword = await bcrypt.hash(data.password, 10);

    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role, // 'ADMIN', 'TEACHER', 'STUDENT'
        code: data.code || null, // NIP atau NISN (Opsional)
        
        // Kalau Role-nya TEACHER, otomatis bikin Profile kosong biar ga error relasi
        teacherProfile: data.role === 'TEACHER' ? { create: {} } : undefined,
        
        // Kalau Role-nya STUDENT, studentProfile dibuat lewat menu Siswa aja biar lengkap
      },
    });
  }

  // Update User (Bisa ganti password juga)
  async update(id: string, data: any) {
    // Kalau ada password baru, hash dulu
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    } else {
      delete data.password; // Jangan update password kalau kosong
    }

    return this.prisma.user.update({
      where: { id },
      data: data,
    });
  }

  // Hapus User
  async delete(id: string) {
    return this.prisma.user.delete({ where: { id } });
  }
}