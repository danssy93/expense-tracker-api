// src/database/seeds/seed.ts
import { datasource } from '../datasource';
import { Category } from '../entity/category.entity';
import { CategoryType } from '../enum/enum';

async function seed() {
  await datasource.initialize();
  console.log('🔌 Database connected...');

  const categoryRepo = datasource.getRepository(Category);

  const categories = [
    // Expense categories
    { name: 'Food', type: CategoryType.EXPENSE },
    { name: 'Transport', type: CategoryType.EXPENSE },
    { name: 'Bills', type: CategoryType.EXPENSE },
    { name: 'Rent', type: CategoryType.EXPENSE },

    // Income categories
    { name: 'Salary', type: CategoryType.INCOME },
    { name: 'Freelance', type: CategoryType.INCOME },
  ];

  for (const item of categories) {
    // avoid duplicates if seed is run multiple times
    const existing = await categoryRepo.findOne({
      where: { name: item.name },
    });

    if (!existing) {
      const category = categoryRepo.create(item);
      await categoryRepo.save(category);
      console.log(`✅ Created category: ${item.name} (${item.type})`);
    } else {
      console.log(`⏭️  Skipped: ${item.name} already exists`);
    }
  }

  console.log('🎉 Seeding completed successfully');
  await datasource.destroy();
}

seed().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});
