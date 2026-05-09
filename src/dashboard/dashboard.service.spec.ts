import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import {
  Transaction,
  TransactionType,
} from 'src/database/entity/transaction.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('DashboardService', () => {
  let service: DashboardService;
  let transactionRepo: jest.Mocked<Repository<Transaction>>;

  const mockTransactionRepo = {
    find: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    addGroupBy: jest.fn().mockReturnThis(),
    getRawMany: jest.fn(),
  };

  beforeEach(async () => {
    mockTransactionRepo.createQueryBuilder.mockReturnValue(
      mockQueryBuilder as any,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepo,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    transactionRepo = module.get(getRepositoryToken(Transaction));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getSummary', () => {
    it('should return dashboard summary correctly', async () => {
      const userId = 1;

      const incomeTransactions = [
        { amount: 5000, type: TransactionType.INCOME },
        { amount: 3000, type: TransactionType.INCOME },
      ];

      const expenseTransactions = [
        { amount: 2000, type: TransactionType.EXPENSE },
        { amount: 1000, type: TransactionType.EXPENSE },
      ];

      const recentTransactions = [
        {
          id: 1,
          amount: 5000,
          createdAt: new Date(),
          category: { name: 'Salary' },
        },
      ];

      const categoryBreakdown = [
        {
          categoryName: 'Salary',
          type: TransactionType.INCOME,
          total: '8000',
          count: '2',
        },
      ];

      transactionRepo.find
        .mockResolvedValueOnce(incomeTransactions as any)
        .mockResolvedValueOnce(expenseTransactions as any)
        .mockResolvedValueOnce(recentTransactions as any);

      mockQueryBuilder.getRawMany.mockResolvedValue(categoryBreakdown);

      const result = await service.getSummary(userId);

      expect(result).toEqual({
        summary: {
          totalIncome: 8000,
          totalExpenses: 3000,
          balance: 5000,
          status: 'surplus',
        },
        transactionCounts: {
          income: 2,
          expenses: 2,
          total: 4,
        },
        categoryBreakdown,
        recentTransactions,
      });

      expect(transactionRepo.find).toHaveBeenCalledTimes(3);
      expect(mockQueryBuilder.getRawMany).toHaveBeenCalled();
    });

    it('should return deficit when expenses exceed income', async () => {
      const userId = 1;

      transactionRepo.find
        .mockResolvedValueOnce([{ amount: 1000 }] as any) // income
        .mockResolvedValueOnce([{ amount: 3000 }] as any) // expenses
        .mockResolvedValueOnce([] as any); // recent

      mockQueryBuilder.getRawMany.mockResolvedValue([]);

      const result = await service.getSummary(userId);

      expect(result.summary).toEqual({
        totalIncome: 1000,
        totalExpenses: 3000,
        balance: -2000,
        status: 'deficit',
      });
    });
  });
});
