
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsUUID,
  IsDateString,
  MaxLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { TaskPriority } from '../entities/task.entity.js';

export class CreateTaskDto {
  @ApiProperty({
    example: 'Mengerjakan UUK Backend',
    description: 'Judul tugas',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @ApiPropertyOptional({
    example: 'Menyelesaikan API menggunakan NestJS',
    description: 'Deskripsi tugas',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: TaskPriority,
    example: TaskPriority.HIGH,
  })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({
    example: '2026-12-05T23:59:00.000Z',
    description: 'Deadline tugas dalam format tanggal ISO',
  })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({
    example: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
    description: 'ID kategori yang sudah dibuat',
  })
  @IsUUID()
  categoryId: string;
}
