
import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  MinLength,
  MaxLength,
  IsNotEmpty,
} from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({
    example: 'Taskflow123',
    description: 'Password lama',
  })
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @ApiProperty({
    example: 'Taskflow456',
    description: 'Password baru',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(50)
  newPassword: string;
}
