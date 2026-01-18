import { Controller, Get, Request, UseGuards } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('teachers')
export class TeachersController {
  constructor(private readonly teachersService: TeachersService) {}

  @UseGuards(JwtAuthGuard) // <--- Wajib Login
  @Get('dashboard')
  getDashboard(@Request() req) {
    // req.user.id dapet dari Token JWT
    return this.teachersService.getDashboardData(req.user.id);
  }
}