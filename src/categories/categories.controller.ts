import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CreateCategoryDto } from './dtos/createCategory.dto';
import type { Response } from 'express';
import { CurrentUser } from 'src/common/current-user.guard';
import { Users } from 'src/database/entity/users.entity';
import { ResponseFormat } from 'src/common/ResponseFormat';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import {
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiAcceptedResponse,
  ApiUnauthorizedResponse,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UpdateCategoryDto } from './dtos/updateCategory.dto';

@ApiTags('Categories')
@Controller('categories')
@ApiBearerAuth('jwt')
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @ApiOkResponse({
    description: 'Successful',
  })
  @ApiBadRequestResponse({
    description: 'Bad request',
  })
  @ApiAcceptedResponse({
    description: 'Accepted',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized',
  })
  @Post()
  async create(
    @CurrentUser() user: Users,
    @Res() res: Response,
    @Body() createCategoryDto: CreateCategoryDto,
  ) {
    const category = await this.categoriesService.create(
      createCategoryDto,
      user.id,
    );
    return ResponseFormat.success(
      res,
      'Category created successfully',
      category,
    );
  }

  @Get()
  async getAll(@CurrentUser() user: Users, @Res() res: Response) {
    const categories = await this.categoriesService.findAll(user.id);
    return ResponseFormat.success(
      res,
      'Categories retrieved successfully',
      categories,
    );
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
    @CurrentUser() user,
    @Res() res: Response,
  ) {
    const updatedCategory = await this.categoriesService.update(
      id,
      updateCategoryDto,
      user.id,
    );
    return ResponseFormat.success(
      res,
      'Category updated successfully',
      updatedCategory,
    );
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user,
    @Res() res: Response,
  ) {
    await this.categoriesService.delete(id, user.id);
    return ResponseFormat.success(res, 'Category deleted successfully', null);
  }
}
