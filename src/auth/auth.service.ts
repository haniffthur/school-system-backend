import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // 1. Fungsi Login
  async login(email: string, pass: string) {
    // Cari user berdasarkan email
    const user = await this.prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      throw new UnauthorizedException('Email tidak ditemukan');
    }

    // Cek Password (User biasa di-hash, Admin mungkin masih plain text kalau belum diupdate)
    // Kita asumsi semua password sudah di-hash pake bcrypt ya.
    const isMatch = await bcrypt.compare(pass, user.password);
    
    if (!isMatch) {
      throw new UnauthorizedException('Password salah');
    }

    // Kalau cocok, bikin TOKEN
    const payload = { sub: user.id, email: user.email, role: user.role, name: user.name };
    
    return {
      access_token: this.jwtService.sign(payload), // <--- INI TOKENNYA
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        avatar: user.avatar
      }
    };
  }
}