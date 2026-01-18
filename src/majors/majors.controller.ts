import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { MajorsService } from './majors.service';

@Controller('majors')
export class MajorsController {
  constructor(private readonly majorsService: MajorsService) {}

  @Get()
  findAll() { return this.majorsService.findAll(); }

  @Post()
  create(@Body() data: any) { return this.majorsService.create(data); }

  @Delete(':id')
  delete(@Param('id') id: string) { return this.majorsService.delete(id); }
}