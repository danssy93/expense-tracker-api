import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { CategoryType } from 'src/database/enum/enum';

export class CreateCategoryDto {
  @IsNotEmpty({ message: 'Name is required.' })
  @IsString()
  @ApiProperty({
    description: 'name of item acquire or spent on',
    example: 'food',
    required: true,
    title: 'Name',
  })
  name: string;

  @IsNotEmpty({ message: 'Type is required.' })
  @ApiProperty({
    description: 'categories of item',
    example: 'expense / income',
    required: true,
    title: 'Type',
  })
  @IsEnum(CategoryType)
  type: CategoryType;
}
