import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { CredentialsService } from './credentials.service';
import { SessionAuth } from './session-auth.provider';
import { RolePolicy } from './role.policy';

@Module({
    imports: [UsersModule],
    controllers: [AuthController],
    providers: [CredentialsService, SessionAuth, RolePolicy],
})
export class AuthModule {}