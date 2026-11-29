import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoriesService } from './categories.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guards.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@ApiTags('Categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Menampilkan semua kategori milik user' })
  findAll(@Request() req: any) {
    return this.categoriesService.findAll(req.user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail kategori' })
  findOne(@Param('id', ParseUUIDPipe) id: string, @Request() req: any) {
    return this.categoriesService.findOne(id, req.user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Membuat kategori baru' })
  create(@Body() body: CreateCategoryDto, @Request() req: any) {
    return this.categoriesService.create(req.user.sub, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mengubah kategori' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateCategoryDto,
    @Request() req: any,
  ) {
    return this.categoriesService.update(id, req.user.sub, body);
  }
  @Delete(':id')
  @ApiOperation({ summary: 'Menghapus kategori' })
  remove(@Param('id', ParseUUIDPipe) id: string, @Request() req: any) {
    return this.categoriesService.remove(id, req.user.sub);
  }
}
