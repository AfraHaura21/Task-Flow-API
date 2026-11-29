import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TaskAttachment } from './entities/task-attachment.entity.js';
import { Task } from '../tasks/entities/task.entity.js';
import { AttachmentService } from './attachment.service.js';
import { SupabaseModule } from '../supabase/supabase.module.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { AttachmentController } from './attachment.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskAttachment, Task]),
    SupabaseModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') as any,
        },
      }),
    }),
  ],
  controllers: [AttachmentController],
  providers: [AttachmentService, JwtAuthGuard],
})
export class AttachmentModule {}