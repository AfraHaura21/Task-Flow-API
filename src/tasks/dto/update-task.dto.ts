
import { PartialType, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

import { CreateTaskDto } from './create-task.dto.js';
import { TaskStatus } from '../entities/task.entity.js';

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.IN_PROGRESS,
    description: 'Status tugas',
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
