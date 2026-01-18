import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StudentsModule } from './students/students.module';
import { ClassesModule } from './classes/classes.module';
import { MajorsModule } from './majors/majors.module';
import { TeachersModule } from './teachers/teachers.module';
import { SubjectsModule } from './subjects/subjects.module';   // <-- BARU
import { SchedulesModule } from './schedules/schedules.module'; // <-- BARU
import { AttendanceModule } from './attendance/attendance.module'; // (Asumsi sudah ada/akan ada)

@Module({
  imports: [
    PrismaModule,
    AuthModule,
 UsersModule,
    StudentsModule,
    ClassesModule,
    MajorsModule,
    TeachersModule,
    SubjectsModule,   // <-- Jangan lupa masukin sini
    SchedulesModule,  // <-- Dan sini
    AttendanceModule, 
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}