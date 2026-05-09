import {
  Controller,
  Get,
  ParseIntPipe,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { CurrentUser } from 'src/common/current-user.guard';
import { Users } from 'src/database/entity/users.entity';
import { ResponseFormat } from 'src/common/ResponseFormat';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('Reports')
@ApiBearerAuth('jwt')
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @ApiOkResponse({ description: 'Monthly report fetched successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiQuery({ name: 'month', required: true, example: 5 })
  @ApiQuery({ name: 'year', required: true, example: 2026 })
  @Get('monthly')
  async getMonthlyReport(
    @CurrentUser() user: Users,
    @Query('month', ParseIntPipe) month: number,
    @Query('year', ParseIntPipe) year: number,
    @Res() res: Response,
  ) {
    const report = await this.reportsService.getMonthlyReport(
      user.id,
      month,
      year,
    );
    return ResponseFormat.success(
      res,
      'Monthly report fetched successfully',
      report,
    );
  }
}
