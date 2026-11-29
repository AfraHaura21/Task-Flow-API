import {
  Controller,
  Get,
  UseGuards,
  Req,
  NotFoundException,
  Body,
  Patch,
} from '@nestjs/common';

import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './user.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Melihat profil pengguna' })
  async getProfile(@Req() request: any) {
    const userId = request.user.sub;

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    return {
      message: 'Berhasil mengambil profil',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    };
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Memperbarui profil pengguna' })
  updateProfile(
    @Req() request: any,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const userId = request.user.sub;

    return this.usersService.updateProfile(userId, updateProfileDto);
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mengubah password pengguna' })
  changePassword(
    @Req() request: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userId = request.user.sub;

    return this.usersService.changePassword(userId, changePasswordDto);
  }
}
