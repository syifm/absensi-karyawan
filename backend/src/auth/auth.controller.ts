import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';

import { CurrentUser, Public, SignInService } from '@nestjs/authentication';

import { SignInDto } from './dto/sign-in.dto';
import { CredentialsService } from './credentials.service';
import { UsersService } from '../users/users.service';
import { Can } from '@nestjs/authorization';
import { RolePolicy } from './role.policy';

type AuthUser = NonNullable<Awaited<ReturnType<UsersService['findById']>>>;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  @Public()
  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() body: SignInDto) {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { session } = await this.signInService.signIn(user.id, {
      method: 'password',
    });

    return {
      mfaRequired: session.mfa === 'pending',
      role: user.role,
    };
  }

  @Get('me')
  @Can(RolePolicy, 'authenticated')
  getMe(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Public()
  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException();
    }
  }
}
