import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PasswordHasher } from '@nestjs/authentication';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async findAll(search?: string) {
    return this.prisma.employee.findMany({
      where: {
        is_active: true,
        ...(search
          ? {
              name: {
                contains: search,
              },
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        division: true,
        position: true,
        created_at: true,
        user: {
          select: {
            email: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        name: true,
        division: true,
        position: true,
        created_at: true,
        user: {
          select: {
            email: true,
          },
        },
        attendances: {
          orderBy: {
            date: 'desc',
          },
          select: {
            date: true,
            clock_in: true,
            clock_out: true,
            clock_in_photo: true,
            clock_out_photo: true,
            created_at: true,
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    division: string;
    position: string;
  }) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }
    const passwordHash = await this.passwordHasher.hash(data.password);

    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: passwordHash,
          role: 'EMPLOYEE',
        },
      });

      const employee = await tx.employee.create({
        data: {
          name: data.name,
          division: data.division,
          position: data.position,
          user_id: user.id,
        },
        select: {
          id: true,
          name: true,
          division: true,
          position: true,
          created_at: true,
          user: {
            select: {
              email: true,
            },
          },
        },
      });

      return employee;
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      email?: string;
      division?: string;
      position?: string;
    },
  ) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      select: {
        id: true,
        user_id: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (data.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: {
          email: data.email,
        },
      });

      if (existingUser && existingUser.id !== employee.user_id) {
        throw new ConflictException('Email is already registered');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      if (data.email) {
        await tx.user.update({
          where: {
            id: employee.user_id,
          },
          data: {
            email: data.email,
          },
        });
      }

      return tx.employee.update({
        where: { id },
        data: {
          name: data.name,
          division: data.division,
          position: data.position,
        },
        select: {
          id: true,
          name: true,
          division: true,
          position: true,
          created_at: true,
          user: {
            select: {
              email: true,
            },
          },
        },
      });
    });
  }

  async remove(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      select: {
        id: true,
        is_active: true,
      },
    });

    if (!employee || !employee.is_active) {
      throw new NotFoundException('Employee not found');
    }

    return this.prisma.employee.update({
      where: { id },
      data: {
        is_active: false,
      },
      select: {
        id: true,
        name: true,
        is_active: true,
      },
    });
  }
}
