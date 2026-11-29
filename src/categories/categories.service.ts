import {Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // Menampilkan semua kategori milik user
  findAll(userId: string) {
    return this.categoryRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  // Menampilkan satu kategori
  async findOne(id: string, userId: string) {
    const category = await this.categoryRepository.findOne({
      where: { id, userId },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return category;
  }

  // Membuat kategori baru
  async create(userId: string, data: CreateCategoryDto) {
  const existingCategory = await this.categoryRepository.findOne({
    where: { name: data.name, userId },
  });

  if (existingCategory) {
    throw new ConflictException('Nama kategori sudah digunakan');
  }

  const category = this.categoryRepository.create({
    name: data.name,
    description: data.description ?? null,
    userId,
  });

  return this.categoryRepository.save(category);
}

  // Mengubah kategori
  async update(
  id: string,
  userId: string,
  data: UpdateCategoryDto,
) {
  const category = await this.findOne(id, userId);

  if (data.name && data.name !== category.name) {
    const existingCategory = await this.categoryRepository.findOne({
      where: { name: data.name, userId },
    });

    if (existingCategory) {
      throw new ConflictException('Nama kategori sudah digunakan');
    }
  }

  Object.assign(category, data);

  return this.categoryRepository.save(category);
}

  // Menghapus kategori
  async remove(id: string, userId: string) {
    const category = await this.findOne(id, userId);

    await this.categoryRepository.remove(category);

    return {
      message: 'Kategori berhasil dihapus',
    };
  }
}
