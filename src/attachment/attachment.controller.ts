import {
  Controller,
  Post,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Get,
  Delete,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { AttachmentService } from './attachment.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';

@ApiTags('Attachments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks/:taskId/attachments')
export class AttachmentController {
  constructor(private readonly attachmentsService: AttachmentService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Mengunggah attachment ke task' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
      required: ['file'],
    },
  })
  upload(
    @Param('taskId') taskId: string,
    @Req() req: any,
    @UploadedFile() file: any,
  ) {
    return this.attachmentsService.upload(taskId, req.user.sub, file);
  }
  @Get()
  @ApiOperation({ summary: 'Melihat semua attachment pada task' })
  findAll(@Param('taskId') taskId: string, @Req() req: any) {
    return this.attachmentsService.findAll(taskId, req.user.sub);
  }

  // Melihat detail satu attachment
  @Get(':attachmentId')
  @ApiOperation({ summary: 'Melihat detail attachment' })
  findOne(
    @Param('taskId') taskId: string,
    @Param('attachmentId') attachmentId: string,
    @Req() req: any,
  ) {
    return this.attachmentsService.findOne(taskId, attachmentId, req.user.sub);
  }

  // Menghapus attachment
  @Delete(':attachmentId')
  @ApiOperation({ summary: 'Menghapus attachment' })
  remove(
    @Param('taskId') taskId: string,
    @Param('attachmentId') attachmentId: string,
    @Req() req: any,
  ) {
    return this.attachmentsService.remove(taskId, attachmentId, req.user.sub);
  }
}
