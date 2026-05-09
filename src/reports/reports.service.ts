import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Transaction,
  TransactionType,
} from 'src/database/entity/transaction.entity';
import { CategoryType } from 'src/database/enum/enum';
import { Repository } from 'typeorm';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepo: Repository<Transaction>,
  ) {}
  async getMonthlyReport(userId: number, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const transactions = await this.transactionRepo
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.category', 'category')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.date BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .getMany();

    // sum income
    const income = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    // sum expenses
    const expense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const categoryBreakdown = transactions.reduce(
      (acc, t) => {
        const categoryName = t.category?.name || 'Uncategorized';
        if (!acc[categoryName]) {
          acc[categoryName] = { income: 0, expense: 0 };
        }
        if (t.type === TransactionType.INCOME) {
          acc[categoryName].income += Number(t.amount);
        } else {
          acc[categoryName].expense += Number(t.amount);
        }
        return acc;
      },
      {} as Record<string, { income: number; expense: number }>,
    );

    // top expense category
    const topExpenseCategory = Object.entries(categoryBreakdown)
      .filter(([, v]) => v.expense > 0)
      .sort((a, b) => b[1].expense - a[1].expense)[0];

    return {
      period: {
        month,
        year,
        from: startDate.toISOString().split('T')[0],
        to: endDate.toISOString().split('T')[0],
      },
      income,
      expense,
      balance: income - expense,
      status: income - expense >= 0 ? 'surplus' : 'deficit',
      transactionCount: transactions.length,
      categoryBreakdown,
      topExpenseCategory: topExpenseCategory
        ? {
            name: topExpenseCategory[0],
            amount: topExpenseCategory[1].expense,
          }
        : null,
    };
  }
}
