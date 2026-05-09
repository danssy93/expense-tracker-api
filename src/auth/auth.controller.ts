import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dtos/indext';
import { ResponseFormat } from 'src/common/ResponseFormat';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiBody,
  ApiBadRequestResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from './guards/jwt.guard';
import type { Request, Response } from 'express';
import { RefreshTokenDto } from './dtos/refresh-token.dto';
import { Public } from './strategies/public.strategy';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({
    summary: 'Customer Authentication',
    description: 'Validate login credential and provide auth token',
  })
  @ApiOkResponse({
    description: 'Login successful',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials',
  })
  @ApiBody({
    type: LoginDto,
    description: 'Login details',
  })
  @HttpCode(HttpStatus.OK)
  @Public()
  @Post('login')
  async signIn(@Body() signInDto: LoginDto, @Res() res: Response) {
    const { message, data, status } = await this.authService.signIn(signInDto);
    return ResponseFormat.success(res, message, data, status);
  }

  @ApiOperation({
    summary: 'Deactivate customer token',
    description: 'Logout customer and blacklist token',
  })
  @ApiOkResponse({
    description: 'Deactivation/Logout successful',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid user',
  })
  @ApiBadRequestResponse({
    description: 'Validation failed or required parameters missing.',
  })
  @ApiBearerAuth('CustomerJWT')
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async signOut(@Req() req: Request, @Res() res: Response) {
    const user = (req as any).user;
    await this.authService.signOut(user.id);
    return ResponseFormat.ok(res, 'Logout successful');
  }

  @Post('refresh')
  async refreshToken(@Body() body: RefreshTokenDto, @Res() res: Response) {
    const { message, data, status } = await this.authService.refreshToken(
      body.refreshToken,
    );
    return ResponseFormat.success(res, message, data, status);
  }
}
