// src/attendance/attendance.module.ts
import { Module } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AttendanceController } from './attendance.controller';
import { AttendanceGateway } from './attendance.gateway'; // <--- 1. Pastikan di-import

@Module({
  controllers: [AttendanceController],
  providers: [
    AttendanceService, 
    AttendanceGateway // <--- 2. WAJIB DIMASUKIN SINI
  ], 
})
export class AttendanceModule {}