import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import { PrismaService } from '../db/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StorageService {
  private readonly uploadPath = './uploads';
  private readonly maxFileSize = 10 * 1024 * 1024; // 10MB
  private readonly allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (file.size > this.maxFileSize) {
      throw new BadRequestException('File size exceeds limit (10MB)');
    }

    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('File type not allowed');
    }
  }

  async saveFile(file: Express.Multer.File, userId: string): Promise<any> {
    this.validateFile(file);

    // Ensure upload directory exists
    await fs.mkdir(this.uploadPath, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    const filename = `${timestamp}-${Math.random().toString(36).substring(2, 15)}${extension}`;
    const filePath = path.join(this.uploadPath, filename);

    // Save file to disk
    await fs.writeFile(filePath, file.buffer);

    // Save file metadata to database
    const fileRecord = await this.prisma.file.create({
      data: {
        userId,
        filename,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        path: filePath,
        url: this.getUploadUrl(filename),
      },
    });

    return fileRecord;
  }

  async getUserFiles(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [files, total] = await Promise.all([
      this.prisma.file.findMany({
        where: { userId },
        skip,
        take: limit,
        select: {
          id: true,
          filename: true,
          originalName: true,
          size: true,
          mimeType: true,
          createdAt: true,
          updatedAt: true,
          url: true,
          isPublic: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.file.count({ where: { userId } }),
    ]);

    return {
      files,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getFileById(id: string, userId: string) {
    const file = await this.prisma.file.findFirst({
      where: {
        id,
        userId, // Ensure user can only access their own files
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    return file;
  }

  async updateFileMetadata(id: string, userId: string, updateData: { originalName?: string; isPublic?: boolean }) {
    const file = await this.prisma.file.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    return this.prisma.file.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteFile(id: string, userId: string): Promise<boolean> {
    const file = await this.prisma.file.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    try {
      // Delete file from disk
      await fs.unlink(file.path);

      // Delete file record from database
      await this.prisma.file.delete({
        where: { id },
      });

      return true;
    } catch (error) {
      return false;
    }
  }

  async getFileInfo(filePath: string) {
    try {
      const stats = await fs.stat(filePath);
      return {
        size: stats.size,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime,
      };
    } catch (error) {
      return null;
    }
  }

  getUploadUrl(filename: string): string {
    const baseUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');
    return `${baseUrl}/uploads/${filename}`;
  }

  getFileStats(userId: string) {
    return this.prisma.file.groupBy({
      by: ['mimeType'],
      where: { userId },
      _count: {
        id: true,
      },
      _sum: {
        size: true,
      },
    });
  }
}