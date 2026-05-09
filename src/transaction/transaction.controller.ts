import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dtos/createTransaction.dto';
import { CurrentUser } from 'src/common/current-user.guard';
import type { Response } from 'express';
import { ResponseFormat } from 'src/common/ResponseFormat';
import {
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiAcceptedResponse,
  ApiUnauthorizedResponse,
  ApiBody,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateTransactionDto } from './dtos/updateTransaction.dto';

@ApiTags('User transaction module')
@UseGuards(JwtAuthGuard)
@Controller('transaction')
@ApiBearerAuth('jwt')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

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
  @ApiBody({ type: CreateTransactionDto })
  @Post()
  async createTransaction(
    @Res() res: Response,
    @Body() createTransactionDto: CreateTransactionDto,
    @CurrentUser('id', ParseIntPipe) userId: number,
  ) {
    const transaction = await this.transactionService.create(
      createTransactionDto,
      userId,
    );
    return ResponseFormat.success(
      res,
      'Transaction created successfully',
      transaction,
    );
  }

  @ApiOkResponse({
    description: 'Successful',
  })
  @ApiBadRequestResponse({
    description: 'Bad request',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized',
  })
  @Get()
  async fetchAllTransaction(
    @Res() res: Response,
    @CurrentUser('id', ParseIntPipe) userId: number,
    @Query() query: any,
  ) {
    const transaction = await this.transactionService.findAll(userId, query);
    return ResponseFormat.success(res, 'Fetch Successful', transaction);
  }

  @ApiOkResponse({
    description: 'Successful',
  })
  @ApiBadRequestResponse({
    description: 'Bad request',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized',
  })
  @Get(':id')
  async fetchTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
    @CurrentUser('id', ParseIntPipe) userId: number,
  ) {
    const transaction = await this.transactionService.findOne(id, userId);
    return ResponseFormat.success(res, 'Fetch Successful', transaction);
  }

  @Patch(':id')
  async updateTransaction(
    @Body() updateDetail: UpdateTransactionDto,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
    @CurrentUser('id', ParseIntPipe) userId: number,
  ) {
    const transaction = await this.transactionService.update(
      id,
      updateDetail,
      userId,
    );
    return ResponseFormat.success(res, 'Update successfully', transaction);
  }

  @Delete(':id')
  async deleteTransaction(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
    @CurrentUser('id', ParseIntPipe) userId: number,
  ) {
    const transaction = await this.transactionService.remove(id, userId);
    return ResponseFormat.success(res, 'deleted successfully', transaction);
  }
}
