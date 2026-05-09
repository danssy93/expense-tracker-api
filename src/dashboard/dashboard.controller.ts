import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import type { Response } from 'express';
import { CurrentUser } from 'src/common/current-user.guard';
import { Users } from 'src/database/entity/users.entity';
import { ResponseFormat } from 'src/common/ResponseFormat';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOkResponse,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';

@ApiTags('Dashboard')
@ApiBearerAuth('jwt')
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @ApiOkResponse({ description: 'Dashboard summary fetched successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @Get('summary')
  async getSummary(@Res() res: Response, @CurrentUser() user: Users) {
    const summary = await this.dashboardService.getSummary(user.id);
    return ResponseFormat.success(
      res,
      'Dashboard summary fetched successfully',
      summary,
    );
  }
}
