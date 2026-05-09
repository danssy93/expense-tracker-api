import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/database/entity/category.entity';
import { Transaction } from 'src/database/entity/transaction.entity';
import { Repository } from 'typeorm';
import { CreateTransactionDto } from './dtos/createTransaction.dto';
import { UpdateTransactionDto } from './dtos/updateTransaction.dto';
import { ApiFeatures } from 'src/database/utils/pagination.service';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
    @InjectRepository(Category)
    private readonly categoryRepo: Repository<Category>,
  ) {}

  async create(createDetails: CreateTransactionDto, UserId: number) {
    const category = await this.categoryRepo.findOne({
      where: { id: createDetails.categoryId, user: { id: UserId } },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const transaction = this.transactionRepo.create({
      amount: createDetails.amount,
      type: createDetails.type,
      description: createDetails.description,
      date: createDetails.date,
      category,
      user: { id: UserId },
    });
    return await this.transactionRepo.save(transaction);
  }

  //   async findAll(userid: number) {
  //    const category = await this.transactionRepo.find({
  //       where: {
  //         user: { id: userid },
  //       },
  //       order: {
  //         createdAt: 'DESC',
  //       },
  //     });
  //   }

  async findAll(userId: number, query: any) {
    const features = new ApiFeatures(this.transactionRepo, query)
      .parsePaginationDto()
      .filter()
      .addWhere('entity.user.id = :userId', { userId })
      .sort()
      .paginate();

    return await features.getResults();
  }

  async findOne(id: number, userId: number) {
    const transaction = await this.transactionRepo.findOne({
      where: {
        id,
        user: { id: userId },
      },
    });
    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return transaction;
  }

  async update(
    id: number,
    updateDetails: UpdateTransactionDto,
    userid: number,
  ) {
    const transaction = await this.findOne(id, userid);
    Object.assign(transaction, updateDetails);
    return await this.transactionRepo.save(transaction);
  }

  async remove(id: number, userId: number) {
    const transaction = await this.findOne(id, userId);

    await this.transactionRepo.remove(transaction);

    return {
      message: 'Transaction deleted successfully',
    };
  }
}
