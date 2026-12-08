import { Policy } from '@nestjs/authorization';

type AuthUser = {
  id: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
};

@Policy()
export class RolePolicy {
  authenticated(user: AuthUser | null) {
    return user !== null;
  }

  admin(user: AuthUser | null) {
    return user?.role === 'ADMIN';
  }

  employee(user: AuthUser | null) {
    return user?.role === 'EMPLOYEE';
  }
}