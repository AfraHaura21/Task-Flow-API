import { Injectable, BadRequestException, NotFoundException, InternalServerErrorException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { TaskAttachment } from './entities/task-attachment.entity.js';
import { Task } from '../tasks/entities/task.entity.js';
import { SupabaseService } from '../supabase/supabase.service.js';

type UploadedFile = {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class AttachmentService {
  private readonly bucketName: string;

  constructor(
    @InjectRepository(TaskAttachment)
    private readonly attachmentRepository: Repository<TaskAttachment>,

    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    private readonly supabaseService: SupabaseService,
    configService: ConfigService,
  ) {
    this.bucketName =
      configService.get<string>('SUPABASE_BUCKET') || '';

    if (!this.bucketName) {
      throw new Error('SUPABASE_BUCKET belum diatur di .env');
    }
  }

  async upload(taskId: string, userId: string, file: UploadedFile) {
    if (!file) {
      throw new BadRequestException('File wajib diunggah');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new BadRequestException('Ukuran file maksimal 10 MB');
    }

    const allowedMimeTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
    ];

    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Jenis file tidak diperbolehkan');
    }

    const task = await this.taskRepository.findOne({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new NotFoundException('Task tidak ditemukan');
    }

    const attachmentCount = await this.attachmentRepository.count({
      where: { taskId },
    });

    if (attachmentCount >= 5) {
      throw new BadRequestException(
        'Maksimal 5 file untuk setiap task',
      );
    }

    const storagePath = `${taskId}/${randomUUID()}`;
    const supabase = this.supabaseService.getClient();

    const { error } = await supabase.storage
      .from(this.bucketName)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new InternalServerErrorException(
        'Gagal mengunggah file ke Supabase Storage',
      );
    }

    const attachment = this.attachmentRepository.create({
      taskId,
      originalName: file.originalname,
      storagePath,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    });

    try {
      return await this.attachmentRepository.save(attachment);
    } catch (error) {
      await supabase.storage
        .from(this.bucketName)
        .remove([storagePath]);

      throw error;
    }
  }

  async findAll(taskId: string, userId: string) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new NotFoundException('Task tidak ditemukan');
    }

    const attachments = await this.attachmentRepository.find({
      where: { taskId },
      order: { uploadedAt: 'DESC' },
    });

    const supabase = this.supabaseService.getClient();

    return Promise.all(
      attachments.map(async (attachment) => {
        const { data, error } = await supabase.storage
          .from(this.bucketName)
          .createSignedUrl(attachment.storagePath, 3600);

        if (error) {
          throw new InternalServerErrorException(
            'Gagal membuat link akses file',
          );
        }

        return {
          id: attachment.id,
          taskId: attachment.taskId,
          originalName: attachment.originalName,
          mimeType: attachment.mimeType,
          sizeBytes: attachment.sizeBytes,
          uploadedAt: attachment.uploadedAt,
          signedUrl: data.signedUrl,
        };
      }),
    );
  }

  async findOne(
    taskId: string,
    attachmentId: string,
    userId: string,
  ) {
    const attachments = await this.findAll(taskId, userId);

    const attachment = attachments.find(
      (item) => item.id === attachmentId,
    );

    if (!attachment) {
      throw new NotFoundException('Attachment tidak ditemukan');
    }

    return attachment;
  }

  async remove(
    taskId: string,
    attachmentId: string,
    userId: string,
  ) {
    const task = await this.taskRepository.findOne({
      where: { id: taskId, userId },
    });

    if (!task) {
      throw new NotFoundException('Task tidak ditemukan');
    }

    const attachment = await this.attachmentRepository.findOne({
      where: { id: attachmentId, taskId },
    });

    if (!attachment) {
      throw new NotFoundException('Attachment tidak ditemukan');
    }

    const supabase = this.supabaseService.getClient();

    const { error } = await supabase.storage
      .from(this.bucketName)
      .remove([attachment.storagePath]);

    if (error) {
      throw new InternalServerErrorException(
        'Gagal menghapus file dari Supabase Storage',
      );
    }

    await this.attachmentRepository.remove(attachment);

    return {
      message: 'Attachment berhasil dihapus',
    };
  }
}
