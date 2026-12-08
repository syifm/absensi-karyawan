import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { unlink } from 'node:fs/promises';

@Injectable()
export class AttendanceService {
  constructor(private readonly prisma: PrismaService) {}

  private getJakartaDate(): Date {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());

    const year = parts.find((p) => p.type === 'year')!.value;
    const month = parts.find((p) => p.type === 'month')!.value;
    const day = parts.find((p) => p.type === 'day')!.value;

    return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
  }

  async getToday(employeeId: string) {
    const today = this.getJakartaDate();

    return this.prisma.attendance.findUnique({
      where: {
        employee_id_date: {
          employee_id: employeeId,
          date: today,
        },
      },
    });
  }

  async getEmployeesWithoutAttendance() {
    const today = this.getJakartaDate();

    return this.prisma.employee.findMany({
      where: {
        is_active: true,
        attendances: {
          none: {
            date: today,
          },
        },
      },
      select: {
        id: true,
        name: true,
        division: true,
        position: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async getMonthlyAttendance(employeeId: string) {
    const now = new Date();

    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
    }).formatToParts(now);

    const year = Number(parts.find((p) => p.type === 'year')!.value);
    const month = Number(parts.find((p) => p.type === 'month')!.value);

    const startDate = new Date(Date.UTC(year, month - 1, 1));

    const endDate = new Date(Date.UTC(year, month, 1));

    const totalAttendance = await this.prisma.attendance.count({
      where: {
        employee_id: employeeId,
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
    });

    return {
      month,
      year,
      totalAttendance,
    };
  }

  async getAvailableYears(employeeId: string) {
    const records = await this.prisma.attendance.findMany({
      where: {
        employee_id: employeeId,
      },
      select: {
        date: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    const years = [
      ...new Set(records.map((record) => record.date.getUTCFullYear())),
    ];

    return years;
  }

  async getLatestAttendance(employeeId: string) {
    const attendance = await this.prisma.attendance.findFirst({
      where: {
        employee_id: employeeId,
      },
      orderBy: {
        date: 'desc',
      },
      select: {
        date: true,
      },
    });

    return {
      date: attendance?.date ?? null,
    };
  }

  async getHistory(employeeId: string, month: number, year: number) {
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const nextMonth = new Date(Date.UTC(year, month, 1));
    const today = this.getJakartaDate();
    const endDate = today < nextMonth ? today : nextMonth;

    return this.prisma.attendance.findMany({
      where: {
        employee_id: employeeId,
        date: {
          gte: startDate,
          lt: endDate,
        },
      },
      orderBy: {
        date: 'desc',
      },
    });
  }

  async clockIn(employeeId: string, photoPath: string) {
    const today = this.getJakartaDate();
    try {
      const attendance = await this.prisma.attendance.create({
        data: {
          employee_id: employeeId,
          date: today,
          clock_in: new Date(),
          clock_in_photo: photoPath,
        },
      });

      return {
        message: 'Clock In Berhasil',
        data: attendance,
      };
    } catch (error: unknown) {
      await unlink(photoPath).catch(() => undefined);
      if (
        error !== null &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Clock In sudah dilakukan');
      }

      throw error;
    }
  }

  async clockOut(employeeId: string, photoPath: string) {
    const today = this.getJakartaDate();

    try {
      const attendance = await this.prisma.attendance.findUnique({
        where: {
          employee_id_date: {
            employee_id: employeeId,
            date: today,
          },
        },
      });

      if (!attendance) {
        throw new NotFoundException('Clock In belum dilakukan');
      }

      if (attendance.clock_out) {
        throw new ConflictException('Clock Out sudah dilakukan');
      }

      const updatedAttendance = await this.prisma.attendance.update({
        where: {
          employee_id_date: {
            employee_id: employeeId,
            date: today,
          },
        },
        data: {
          clock_out: new Date(),
          clock_out_photo: photoPath,
        },
      });

      return {
        message: 'Clock Out Berhasil',
        data: updatedAttendance,
      };
    } catch (error: unknown) {
      await unlink(photoPath).catch(() => undefined);

      throw error;
    }
  }
}
