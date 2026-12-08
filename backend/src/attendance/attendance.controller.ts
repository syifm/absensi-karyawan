import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Query,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';

import { AttendanceService } from './attendance.service.js';
import { RolePolicy } from '../auth/role.policy.js';
import { attendanceUploadOptions } from './attendance-upload.config.js';

type AuthUser = {
  id: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  employee: {
    id: string;
    name: string;
    division: string;
    position: string;
  } | null;
};

@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('today')
  @Can(RolePolicy, 'employee')
  getToday(@CurrentUser() user: AuthUser) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    return this.attendanceService.getToday(user.employee.id);
  }

  @Get('monthly')
  @Can(RolePolicy, 'employee')
  getMonthlyAttendance(@CurrentUser() user: AuthUser) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    return this.attendanceService.getMonthlyAttendance(user.employee.id);
  }

  @Get('available-years')
  @Can(RolePolicy, 'employee')
  getAvailableYears(@CurrentUser() user: AuthUser) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    return this.attendanceService.getAvailableYears(user.employee.id);
  }

  @Get('latest')
  @Can(RolePolicy, 'employee')
  getLatestAttendance(@CurrentUser() user: AuthUser) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    return this.attendanceService.getLatestAttendance(user.employee.id);
  }

  @Get('history')
  @Can(RolePolicy, 'employee')
  getHistory(
    @CurrentUser() user: AuthUser,
    @Query('month') month: string,
    @Query('year') year: string,
  ) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    const parsedMonth = Number(month);
    const parsedYear = Number(year);

    if (!Number.isInteger(parsedMonth) || parsedMonth < 1 || parsedMonth > 12) {
      throw new BadRequestException('Bulan tidak valid');
    }

    if (
      !Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > 9999
    ) {
      throw new BadRequestException('Tahun tidak valid');
    }

    return this.attendanceService.getHistory(
      user.employee.id,
      parsedMonth,
      parsedYear,
    );
  }

  @Post('clock-in')
  @Can(RolePolicy, 'employee')
  @UseInterceptors(FileInterceptor('photo', attendanceUploadOptions))
  clockIn(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    if (!file) {
      throw new BadRequestException('Foto harus diisi');
    }

    return this.attendanceService.clockIn(user.employee.id, file.path);
  }

  @Post('clock-out')
  @Can(RolePolicy, 'employee')
  @UseInterceptors(FileInterceptor('photo', attendanceUploadOptions))
  clockOut(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!user.employee) {
      throw new BadRequestException('Data karyawan tidak ditemukan');
    }

    if (!file) {
      throw new BadRequestException('Foto harus diisi');
    }

    return this.attendanceService.clockOut(user.employee.id, file.path);
  }

  @Get('admin/not-clocked-in')
  @Can(RolePolicy, 'admin')
  getEmployeesNotClockedIn() {
    return this.attendanceService.getEmployeesWithoutAttendance();
  }
}
