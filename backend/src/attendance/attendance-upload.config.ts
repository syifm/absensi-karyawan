import type { Request } from 'express';
import { diskStorage } from 'multer';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { BadRequestException } from '@nestjs/common';

export const attendanceUploadOptions = {
  storage: diskStorage({
    destination: join(process.cwd(), 'uploads', 'attendance'),

    filename: (req, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();

      callback(null, `${randomUUID()}${extension}`);
    },
  }),

  fileFilter: (
    _req: Request,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    const allowedTypes = ['image/jpeg', 'image/png'];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new BadRequestException('Format tidak sesuai'),
        false,
      );
    }
    callback(null, true);
  },

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
};
