import 'dotenv/config';

import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { PasswordHasher } from '@nestjs/authentication';

const adapter = new PrismaMariaDb({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'absensikaryawan',
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });
const passwordHasher = new PasswordHasher();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured');
  }

  const adminHash = await passwordHasher.hash(adminPassword);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      password: adminHash,
    },
    create: {
      email: adminEmail,
      password: adminHash,
      role: 'ADMIN',
    },
  });

  console.log(`Berhasil: ${adminEmail}`);

  const employeeEmail = process.env.EMPLOYEE_EMAIL?.trim().toLowerCase();
  const employeePassword = process.env.EMPLOYEE_PASSWORD;

  if (!employeeEmail || !employeePassword) {
    throw new Error('EMPLOYEE_EMAIL and EMPLOYEE_PASSWORD must be configured');
  }

  const employeeHash = await passwordHasher.hash(employeePassword);

  await prisma.user.upsert({
    where: { email: employeeEmail },
    update: { password: employeeHash },
    create: {
      email: employeeEmail,
      password: employeeHash,
      role: 'EMPLOYEE',
      employee: {
        create: {
          name: 'Elena Salsabila',
          division: 'IT',
          position: 'Software Engineer',
        },
      },
    },
  });

  console.log(`Berhasil: ${employeeEmail}`);
}

main()
  .catch((error) => {
    console.error('Gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
