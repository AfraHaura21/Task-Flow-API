import { ApiProperty } from '@nestjs/swagger';
import {IsString, IsNotEmpty, MaxLength, IsOptional,} from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Pemrograman Web',
    description: 'Nama kategori',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name: string;

  @ApiProperty({
    example: 'Tugas dan latihan mata pelajaran Pemrograman Web',
    description: 'Deskripsi kategori',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  description?: string;
}

