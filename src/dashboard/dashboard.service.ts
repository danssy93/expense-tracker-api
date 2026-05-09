import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Transaction,
  TransactionType,
} from 'src/database/entity/transaction.entity';
import { CategoryType } from 'src/database/enum/enum';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
  ) {}

  async getSummary(userId: number) {
    const incomeTransactions = await this.transactionRepo.find({
      where: {
        user: { id: userId },
        type: TransactionType.INCOME,
      },
    });

    const expenseTransactions = await this.transactionRepo.find({
      where: {
        user: { id: userId },
        type: TransactionType.EXPENSE,
      },
    });

    const totalIncome = incomeTransactions.reduce(
      (sum, transaction) => sum + Number(transaction.amount),
      0,
    );

    const totalExpenses = expenseTransactions.reduce(
      (sum, transaction) => sum + Number(transaction.amount),
      0,
    );

    const balance = totalIncome - totalExpenses;

    const recentTransactions = await this.transactionRepo.find({
      where: { user: { id: userId } },
      relations: ['category'],
      order: { createdAt: 'DESC' },
      take: 5,
    });

    const categoryBreakdown = await this.transactionRepo
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.category', 'category')
      .where('transaction.userId = :userId', { userId })
      .select('category.name', 'categoryName')
      .addSelect('transaction.type', 'type')
      .addSelect('SUM(transaction.amount)', 'total')
      .addSelect('COUNT(transaction.id)', 'count')
      .groupBy('category.name')
      .addGroupBy('transaction.type')
      .getRawMany();

    return {
      summary: {
        totalIncome,
        totalExpenses,
        balance,
        status: balance >= 0 ? 'surplus' : 'deficit',
      },
      transactionCounts: {
        income: incomeTransactions.length,
        expenses: expenseTransactions.length,
        total: incomeTransactions.length + expenseTransactions.length,
      },
      categoryBreakdown,
      recentTransactions,
    };
  }
}
