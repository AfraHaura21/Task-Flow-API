import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entities.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  findByEmail(email: string) {
  return this.userRepository.findOne({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      password: true,
    },
  });
}  

  findById(id: string) {
    return this.userRepository.findOne({
      where: { id },
    });
  }

  create(data: {
    name: string;
    email: string;
    password: string;
  }) {
    const user = this.userRepository.create(data);

    return this.userRepository.save(user);
  }


async updateProfile(
  id: string,
  updateProfileDto: UpdateProfileDto,
) {
  const user = await this.findById(id);

  if (!user) {
    throw new NotFoundException('Pengguna tidak ditemukan');
  }

  if (updateProfileDto.email) {
    const existingUser = await this.findByEmail(
      updateProfileDto.email,
    );

    if (existingUser && existingUser.id !== id) {
      throw new ConflictException('Email sudah digunakan');
    }
  }

  Object.assign(user, updateProfileDto);

  await this.userRepository.save(user);

  return {
    message: 'Profil berhasil diperbarui',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
}


async changePassword(
  id: string,
  changePasswordDto: ChangePasswordDto,
) {
  const { currentPassword, newPassword } = changePasswordDto;

  const user = await this.findByEmail(
    (await this.findById(id))?.email ?? '',
  );

  if (!user) {
    throw new NotFoundException('Pengguna tidak ditemukan');
  }

  const passwordMatch = await bcrypt.compare(
    currentPassword,
    user.password,
  );

  if (!passwordMatch) {
    throw new UnauthorizedException('Password lama salah');
  }

  const samePassword = await bcrypt.compare(
    newPassword,
    user.password,
  );

  if (samePassword) {
    throw new ConflictException(
      'Password baru tidak boleh sama dengan password lama',
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;

  await this.userRepository.save(user);

  return {
    message: 'Password berhasil diperbarui',
  };
}

}
