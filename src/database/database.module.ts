import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from './datasource';
import { Users } from './entity/users.entity';
import { Category } from './entity/category.entity';
import { Transaction } from './entity/transaction.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: async () => {
        const logger = new Logger('DatabaseModule');
        try {
          Logger.log('Connecting to the database...');
          return dataSourceOptions;
        } catch (error) {
          logger.error('Failed to connect to the database', error.stack);
          throw error;
        }
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {
  static forFeature() {
    return TypeOrmModule.forFeature([Users, Category, Transaction]);
  }
}
