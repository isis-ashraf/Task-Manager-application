import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { JwtService } from '@nestjs/jwt';
import { SignupDto } from './dto/signup.dto.js';
import { SigninDto } from './dto/signin.dto.js';
import { RefreshTokensService } from './refresh-token.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly refreshTokens: RefreshTokensService,
  ) {}

  async signup(dto: SignupDto) {
    const email = dto.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.usersService.create({
        email,
        fullName: dto.fullName.trim(),
        passwordHash,
      });
      return { id: user.id, email: user.email, fullName: user.fullName };
    } catch (error: any) {
      if (error?.code === 'P2002') {
        throw new ConflictException('Email already in use');
      }
      throw error;
    }
  }

  private async buildSession(user: {
    id: number;
    email: string;
    fullName: string;
  }) {
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });
    return {
      accessToken,
      user: { id: user.id, email: user.email, fullName: user.fullName },
    };
  }

  async refresh(rawToken: string | undefined) {
    const { userId, token, expiresAt } =
      await this.refreshTokens.rotate(rawToken);

    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException();

    return {
      ...(await this.buildSession(user)),
      refresh: { token, expiresAt },
    };
  }

  async signin(dto: SigninDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersService.findByEmail(email);

    const passwordOk = user
      ? await bcrypt.compare(dto.password, user.passwordHash)
      : false;

    if (!user || !passwordOk) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      ...(await this.buildSession(user)),
      refresh: await this.refreshTokens.issue(user.id),
    };
  }
  logout(rawToken: string | undefined) {
    return this.refreshTokens.revoke(rawToken);
  }
}
