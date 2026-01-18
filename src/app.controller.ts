// src/app.controller.ts
import { Controller, Get, Res, Req } from '@nestjs/common';
import { type Response } from 'express';
import { join } from 'path';

@Controller()
export class AppController {

  // Tangkap semua variasi: /scan, /scan/, /scan.html
  @Get(['scan', 'scan/', 'scan.html']) 
  getScan(@Res() res: Response) {
    const filePath = join(process.cwd(), 'client', 'scan.html');
    return res.sendFile(filePath);
  }

  // Tangkap semua variasi: /dashboard, /dashboard/, /dashboard.html
  @Get(['dashboard', 'dashboard/', 'dashboard.html'])
  getDashboard(@Res() res: Response) {
    const filePath = join(process.cwd(), 'client', 'dashboard.html');
    return res.sendFile(filePath);
  }
}