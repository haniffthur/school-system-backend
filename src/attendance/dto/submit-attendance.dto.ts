// src/attendance/dto/submit-attendance.dto.ts
export class SubmitAttendanceDto {
  qrToken: string;
  studentId: string;
  latitude?: number;  // Opsional dulu
  longitude?: number; // Opsional dulu
}