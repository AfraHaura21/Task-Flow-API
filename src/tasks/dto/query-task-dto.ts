import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsUUID, IsIn} from 'class-validator';
import { TaskStatus, TaskPriority } from '../entities/task.entity.js';

export class QueryTaskDto {
  @ApiPropertyOptional({
    example: 'UUK Backend',
    description: 'Mencari task berdasarkan judul',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: TaskStatus,
    example: TaskStatus.IN_PROGRESS,
    description: 'Filter berdasarkan status',
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({
    enum: TaskPriority,
    example: TaskPriority.HIGH,
    description: 'Filter berdasarkan prioritas',
  })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({
    example: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
    description: 'Filter berdasarkan kategori',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    example: 'dueDate',
    enum: ['createdAt', 'dueDate', 'title'],
    description: 'Kolom untuk sorting',
  })
  @IsOptional()
  @IsIn(['createdAt', 'dueDate', 'title'])
  sortBy?: 'createdAt' | 'dueDate' | 'title';

  @ApiPropertyOptional({
    example: 'ASC',
    enum: ['ASC', 'DESC'],
    description: 'Urutan data',
  })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  order?: 'ASC' | 'DESC';
}
