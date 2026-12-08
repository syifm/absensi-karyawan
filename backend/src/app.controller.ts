import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AppService } from './app.service';
import { Can } from '@nestjs/authorization';
import { RolePolicy } from './auth/role.policy';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('protected')
  @Can(RolePolicy, 'admin')
  getProtected(): string {
    return 'Kamu berhasil mengakses endpoint khusus Admin!';
  }
}
