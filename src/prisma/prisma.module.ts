// src/prisma/prisma.module.ts
import { Module, Global } from '@nestjs/common'; // Tambahin Global
import { PrismaService } from './prisma.service';

@Global() // PENTING: Biar gak perlu import berkali-kali di module lain
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}