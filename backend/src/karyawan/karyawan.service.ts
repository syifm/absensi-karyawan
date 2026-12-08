// import { Injectable } from '@nestjs/common';
// import { PrismaService } from '../prisma/prisma.service';

// @Injectable()
// export class KaryawanService {
//   constructor(private readonly prisma: PrismaService) {}

//   async findAll() {
//     return this.prisma.karyawan.findMany();
//   }

//   async create(data: {
//     nama: string;
//     email: string;
//     jabatan: string;
//   }) {
//     return this.prisma.karyawan.create({
//       data,
//     });
//   }

//   async update(
//   id: number,
//   data: {
//     nama?: string;
//     email?: string;
//     jabatan?: string;
//   },
// ) {
//   return this.prisma.karyawan.update({
//     where: { id },
//     data,
//   });
// }

// async remove(id: number) {
//   return this.prisma.karyawan.delete({
//     where: { id },
//   });
// }
// }