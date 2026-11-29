import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { QueryTaskDto } from './dto/query-task-dto.js';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  // Membuat task
  async create(userId: string, data: CreateTaskDto) {
    const category = await this.categoryRepository.findOne({
      where: {
        id: data.categoryId,
        userId,
      },
    });

    if (!category) {
      throw new BadRequestException(
        'Kategori tidak ditemukan atau bukan milik Anda',
      );
    }

    const task = this.taskRepository.create({
      ...data,
      userId,
    });

    return this.taskRepository.save(task);
  }

  // Melihat semua task
  async findAll(userId: string, query: QueryTaskDto) {
  const { search, status, priority, categoryId, sortBy, order } = query;

  const queryBuilder = this.taskRepository
    .createQueryBuilder('task')
    .leftJoinAndSelect('task.category', 'category')
    .where('task.userId = :userId', { userId });

  // Search berdasarkan judul dan deskripsi
  if (search) {
    queryBuilder.andWhere(
      '(LOWER(task.title) LIKE LOWER(:search) OR LOWER(task.description) LIKE LOWER(:search))',
      { search: `%${search}%` },
    );
  }

  // Filter berdasarkan status
  if (status) {
    queryBuilder.andWhere('task.status = :status', { status });
  }

  // Filter berdasarkan prioritas
  if (priority) {
    queryBuilder.andWhere('task.priority = :priority', { priority });
  }

  // Filter berdasarkan kategori
  if (categoryId) {
    queryBuilder.andWhere('task.categoryId = :categoryId', {
      categoryId,
    });
  }

  // Sorting
  const sortColumn = sortBy || 'createdAt';
  const sortOrder = order || 'DESC';
  const sortColumns = {
    createdAt: 'task.createdAt',
    dueDate: 'task.dueDate',
    title: 'task.title',
  };

  queryBuilder.orderBy(sortColumns[sortColumn], sortOrder);
  return queryBuilder.getMany();
}

  // Melihat detail task
  async findOne(id: string, userId: string) {
    const task = await this.taskRepository.findOne({
      where: {
        id,
        userId,
      },
      relations: {
        category: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task tidak ditemukan');
    }

    return task;
  }

  // Mengubah task
  async update(id: string, userId: string, data: UpdateTaskDto) {
    const task = await this.findOne(id, userId);

    if (data.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: {
          id: data.categoryId,
          userId,
        },
      });

      if (!category) {
        throw new BadRequestException(
          'Kategori tidak ditemukan atau bukan milik Anda',
        );
      }
    }

    Object.assign(task, data);

    return this.taskRepository.save(task);
  }

  // Menghapus task
  async remove(id: string, userId: string) {
    const task = await this.findOne(id, userId);

    await this.taskRepository.remove(task);

    return {
      message: 'Task berhasil dihapus',
    };
  }
}
