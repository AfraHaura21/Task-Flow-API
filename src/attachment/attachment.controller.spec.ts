import { Test, TestingModule } from '@nestjs/testing';
import { AttachmentController } from './attachment.controller.js';
import { AttachmentService } from './attachment.service.js';

describe('AttachmentController', () => {
  let controller: AttachmentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AttachmentController],
      providers: [AttachmentService],
    }).compile();

    controller = module.get<AttachmentController>(AttachmentController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
