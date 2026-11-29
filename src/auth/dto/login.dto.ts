import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength} from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'afra@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Taskflow123', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}