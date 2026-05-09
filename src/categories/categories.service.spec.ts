import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesService } from './categories.service';
import { Category } from 'src/database/entity/category.entity';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException } from '@nestjs/common';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let repository: Repository<Category>;

  const mockCategoryRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);

    repository = module.get<Repository<Category>>(getRepositoryToken(Category));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create category successfully', async () => {
      const dto = {
        name: 'Food',
        type: 'expense',
      };

      const userId = '1';

      mockCategoryRepository.findOne.mockResolvedValue(null);

      mockCategoryRepository.create.mockReturnValue(dto);

      mockCategoryRepository.save.mockResolvedValue({
        id: '1',
        ...dto,
      });

      const result = await service.create(dto as any, userId);

      expect(result).toEqual({
        id: '1',
        ...dto,
      });

      expect(repository.findOne).toHaveBeenCalled();

      expect(repository.save).toHaveBeenCalled();
    });

    it('should throw conflict exception if category exists', async () => {
      const dto = {
        name: 'Food',
        type: 'expense',
      };

      mockCategoryRepository.findOne.mockResolvedValue({
        id: '1',
        ...dto,
      });

      await expect(service.create(dto as any, '1')).rejects.toThrow(
        ConflictException,
      );
    });
  });
});
