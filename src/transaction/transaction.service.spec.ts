import { Test, TestingModule } from '@nestjs/testing';
import { TransactionService } from './transaction.service';
import { Repository } from 'typeorm';
import { Transaction } from 'src/database/entity/transaction.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Category } from 'src/database/entity/category.entity';

describe('TransactionService', () => {
  let service: TransactionService;
  let transactionRepository: jest.Mocked<Repository<Transaction>>;
  let categoryRepo: jest.Mocked<Repository<Category>>;

  const mockTransactionRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  const mockCategoryRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepo,
        },
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<TransactionService>(TransactionService);
    transactionRepository = module.get(getRepositoryToken(Transaction));
    categoryRepo = module.get(getRepositoryToken(Category));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create transaction for current user', async () => {
      const dto = {
        amount: 3000,
        type: 'expense',
        description: 'transportation',
        date: '2026-05-06',
        categoryId: 1,
      };

      const userId = '1';

      mockCategoryRepository.findOne.mockResolvedValue({
        id: 'category-id',
        name: 'Food',
      });

      mockTransactionRepo.findOne.mockResolvedValue(null);

      mockTransactionRepo.create.mockReturnValue({ ...dto, userId });

      mockTransactionRepo.save.mockResolvedValue({
        id: '1',
        ...dto,
        userId,
      });

      const result = await service.create(dto as any, userId);

      expect(result).toEqual({
        id: '1',
        ...dto,
        userId,
      });

      expect(mockCategoryRepository.findOne).toHaveBeenCalled();
      expect(mockTransactionRepo.create).toHaveBeenCalled();
      expect(mockTransactionRepo.save).toHaveBeenCalled();
    });
  });
});
