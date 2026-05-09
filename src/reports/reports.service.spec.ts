import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service';
import { Repository } from 'typeorm';
import {
  Transaction,
  TransactionType,
} from 'src/database/entity/transaction.entity';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('ReportsService', () => {
  let service: ReportsService;
  let transactionRepo: jest.Mocked<Repository<Transaction>>;

  const mockTransactionRepo = {
    find: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockQueryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    mockTransactionRepo.createQueryBuilder.mockReturnValue(
      mockQueryBuilder as any,
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepo,
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
    transactionRepo = module.get(getRepositoryToken(Transaction));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getMonthlyReport', () => {
    it('should generate monthly report successfully', async () => {
      const mockTransactions = [
        {
          id: 1,
          amount: 5000,
          type: TransactionType.INCOME,
          category: {
            name: 'Salary',
          },
        },
        {
          id: 2,
          amount: 1000,
          type: TransactionType.EXPENSE,
          category: {
            name: 'Food',
          },
        },
        {
          id: 3,
          amount: 2000,
          type: TransactionType.EXPENSE,
          category: {
            name: 'Transport',
          },
        },
        {
          id: 4,
          amount: 3000,
          type: TransactionType.EXPENSE,
          category: {
            name: 'Food',
          },
        },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockTransactions),
      };

      mockTransactionRepo.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.getMonthlyReport(1, 5, 2026);

      expect(result.income).toBe(5000);
      expect(result.expense).toBe(6000);
      expect(result.balance).toBe(-1000);
      expect(result.status).toBe('deficit');
      expect(result.transactionCount).toBe(4);

      expect(result.categoryBreakdown).toEqual({
        Salary: {
          income: 5000,
          expense: 0,
        },
        Food: {
          income: 0,
          expense: 4000,
        },
        Transport: {
          income: 0,
          expense: 2000,
        },
      });

      expect(result.topExpenseCategory).toEqual({
        name: 'Food',
        amount: 4000,
      });
    });

    it('should return null topExpenseCategory when no expenses exist', async () => {
      const mockTransactions = [
        {
          id: 1,
          amount: 10000,
          type: TransactionType.INCOME,
          category: {
            name: 'Salary',
          },
        },
      ];

      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockTransactions),
      };

      mockTransactionRepo.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.getMonthlyReport(1, 5, 2026);

      expect(result.income).toBe(10000);
      expect(result.expense).toBe(0);
      expect(result.balance).toBe(10000);
      expect(result.status).toBe('surplus');
      expect(result.topExpenseCategory).toBeNull();
    });

    it('should return empty report when no transactions exist', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]),
      };

      mockTransactionRepo.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.getMonthlyReport(1, 5, 2026);

      expect(result.income).toBe(0);
      expect(result.expense).toBe(0);
      expect(result.balance).toBe(0);
      expect(result.status).toBe('surplus');
      expect(result.transactionCount).toBe(0);
      expect(result.categoryBreakdown).toEqual({});
      expect(result.topExpenseCategory).toBeNull();
    });
  });
});
