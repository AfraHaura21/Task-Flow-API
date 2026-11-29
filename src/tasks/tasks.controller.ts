import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation} from '@nestjs/swagger';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { QueryTaskDto } from './dto/query-task-dto.js';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  // Membuat task
  @Post()
  @ApiOperation({ summary: 'Membuat task baru' })
  create(@Req() req: any, @Body() data: CreateTaskDto) {
    return this.tasksService.create(req.user.sub, data);
  }

  // Melihat semua task
  @Get()
  @ApiOperation({ summary: 'Melihat semua task' })
  findAll(@Req() req: any, @Query() query: QueryTaskDto) {
    return this.tasksService.findAll(req.user.sub, query);
  }

  // Melihat detail task
  @Get(':id')
  @ApiOperation({ summary: 'Melihat detail task' })
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.tasksService.findOne(id, req.user.sub);
  }

  // Mengubah task
  @Patch(':id')
  @ApiOperation({ summary: 'Mengubah task' })
  update(
    @Param('id') id: string,
    @Req() req: any,
    @Body() data: UpdateTaskDto,
  ) {
    return this.tasksService.update(id, req.user.sub, data);
  }

  // Menghapus task
  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus task' })
  remove(@Param('id') id: string, @Req() req: any) {
    return this.tasksService.remove(id, req.user.sub);
  }
}
