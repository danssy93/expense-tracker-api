import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { TransactionType } from 'src/database/entity/transaction.entity';

export class CreateTransactionDto {
  @IsNotEmpty({ message: 'Amount is required.' })
  @IsNumber()
  @Min(100, { message: 'The minimum amount is 100.' })
  @ApiProperty({
    description: 'Amount of item purchased/ received',
    example: 100,
    required: true,
  })
  amount: number;

  @IsNotEmpty({ message: 'Transaction type is required.' })
  @IsEnum(TransactionType)
  @ApiProperty({
    description: 'Transact type should either be expense/income',
    example: 'income/expense',
    required: true,
    title: 'Transaction type',
  })
  type: TransactionType;

  @IsOptional()
  description?: string;

  @ApiProperty({
    description: ' Date of transction',
    example: '2026-03-02',
    required: true,
  })
  @IsDateString()
  date: Date;

  @ApiProperty({
    description: 'Category unique identifier',
    example: '1',
    required: true,
    title: 'CategoryID',
  })
  @IsNumber()
  categoryId: number;
}
