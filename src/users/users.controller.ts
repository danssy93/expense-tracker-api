import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Res,
} from '@nestjs/common';
import { UsersService } from './users.service';
import {
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto } from './dtos/createUser.dto';
import { ResponseFormat } from 'src/common/ResponseFormat';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserById(@Res() res, @Param('id', ParseIntPipe) id: number) {
    const user = await this.usersService.findById(id);
    return ResponseFormat.success(
      res,
      'User retrived successfully',
      user.toPayload(),
    );
  }

  @Get(':email')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserByEmail(@Res() res, @Param('email') email: string) {
    const user = await this.usersService.findByEmail(email);
    return ResponseFormat.success(
      res,
      'User retrived successfully',
      user.toPayload(),
    );
  }

  @ApiOperation({ summary: 'Get all user' })
  @ApiResponse({ status: 200, description: 'User retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @Get()
  async getAllUser(@Res() res) {
    const user = await this.usersService.find();
    return ResponseFormat.success(res, 'All users retrived successfully', user);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  async createUser(@Res() res, @Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return ResponseFormat.success(
      res,
      'User created successfully',
      user,
      HttpStatus.CREATED,
    );
  }
}
