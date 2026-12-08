// import {
//   Body,
//   Controller,
//   Get,
//   Post,
//   Patch,
//   Param,
//   Delete,
// } from '@nestjs/common';
// import { KaryawanService } from './karyawan.service';

// @Controller('karyawan')
// export class KaryawanController {
//   constructor(private readonly karyawanService: KaryawanService) {}

//   @Get()
//   findAll() {
//     return this.karyawanService.findAll();
//   }

//   @Post()
//   create(
//     @Body()
//     data: {
//       nama: string;
//       email: string;
//       jabatan: string;
//     },
//   ) {
//     return this.karyawanService.create(data);
//   }

//   @Patch(':id')
//   update(
//     @Param('id') id: string,
//     @Body()
//     data: {
//       nama?: string;
//       email?: string;
//       jabatan?: string;
//     },
//   ) {
//     return this.karyawanService.update(Number(id), data);
//   }

//   @Delete(':id')
//   remove(@Param('id') id: string) {
//     return this.karyawanService.remove(Number(id));
//   }
// }
