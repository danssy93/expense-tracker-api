import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { CategoryType } from '../enum/enum';
import { Users } from './users.entity';
import { Transaction } from './transaction.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: CategoryType })
  type: CategoryType;

  @ManyToOne(() => Users, (user) => user.categories)
  user: Users;

  @OneToMany(() => Transaction, (transaction) => transaction.category)
  transactions: Transaction[];
}
