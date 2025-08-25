import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';
import { PrismaService } from '../db/prisma.service';

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
          callback(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
        },
      }),
    }),
  ],
  providers: [StorageService, PrismaService],
  controllers: [StorageController],
  exports: [StorageService],
})
export class StorageModule {}