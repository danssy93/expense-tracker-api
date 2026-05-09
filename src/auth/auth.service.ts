import {
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import { LoginDto } from './dtos/login.dto';
import { Users } from 'src/database/entity/users.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(userId: number) {
    const existingUser = await this.usersService.findById(userId);
    if (!existingUser) {
      throw new UnauthorizedException('Invalid token');
    }
    return {
      id: existingUser.id,
      email: existingUser.email,
      createdAt: existingUser.createdAt,
    };
  }

  async signIn(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }

    if (!(await user.comparePassword(password))) {
      throw new HttpException('Invalid credentials', HttpStatus.UNAUTHORIZED);
    }

    const accessToken = await this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user);

    await this.usersService.update(user.id, { refreshToken });

    const payload = {
      ...user.toPayload(),
      accessToken: accessToken.access_token,
      refreshToken,
    };
    return {
      status: HttpStatus.OK,
      message: 'Login successful',
      data: payload,
    };
  }

  async signOut(userId: number): Promise<void> {
    await this.usersService.update(userId, { refreshToken: null });
  }

  async generateAccessToken(payload: Partial<Users>) {
    const data = {
      sub: payload.id,
      email: payload.email,
    };

    const options: JwtSignOptions = {
      secret: process.env.ACCESS_SECRET,
      expiresIn: (process.env.ACCESS_EXPIRY_TIME || '1d') as any,
    };

    const accessToken = await this.jwtService.signAsync(data, options);

    return {
      type: 'Bearer',
      access_token: accessToken,
      expiresIn: process.env.ACCESS_EXPIRY_TIME || '1d',
    };
  }

  async generateRefreshToken(payload: Partial<Users>) {
    const data = {
      sub: payload.id,
      email: payload.email,
    };

    const refreshToken = await this.jwtService.signAsync(data, {
      secret: process.env.REFRESH_SECRET,
      expiresIn: (process.env.REFRESH_EXPIRY_TIME || '7d') as any,
    });

    return refreshToken;
  }

  async refreshToken(token: string) {
    try {
      // 1. verify the refresh token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.REFRESH_SECRET,
      });

      // 2. find user and validate stored token matches
      const user = await this.usersService.findById(payload.sub);
      if (!user || user.refreshToken !== token) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // 3. generate new access token
      const accessToken = await this.generateAccessToken(user);

      return {
        status: HttpStatus.OK,
        message: 'Token refreshed successfully',
        data: {
          accessToken: accessToken.access_token,
          expiresIn: accessToken.expiresIn,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
