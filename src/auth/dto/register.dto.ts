
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Afra Rahma' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'afra@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Taskflow123', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}
