import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { SubjectsService } from './subjects.service';

@Controller('subjects')
export class SubjectsController {
  constructor(private readonly subjectsService: SubjectsService) {}
  @Get() findAll() { return this.subjectsService.findAll(); }
  @Post() create(@Body() data: any) { return this.subjectsService.create(data); }
  @Delete(':id') delete(@Param('id') id: string) { return this.subjectsService.delete(id); }
}