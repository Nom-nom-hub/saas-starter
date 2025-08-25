import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Request,
  BadRequestException,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  StreamableFile,
  Res
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody, ApiQuery } from '@nestjs/swagger';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateFileMetadataDto } from './dto/update-file-metadata.dto';
import { promises as fs } from 'fs';
import * as path from 'path';
import type { Response } from 'express';

@ApiTags('files')
@Controller('api/files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload a file with metadata',
    description: 'Uploads a file and stores it securely. Supports various file types with size limits. Files can be marked as public or private.'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'File upload with optional metadata',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'The file to upload (max 10MB supported)'
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'File uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'File uploaded successfully' },
        file: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'file_123' },
            filename: { type: 'string', example: 'document.pdf' },
            originalName: { type: 'string', example: 'my-document.pdf' },
            size: { type: 'number', example: 1024000 },
            mimeType: { type: 'string', example: 'application/pdf' },
            url: { type: 'string', example: '/api/files/file_123/download' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid file or missing file',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'No file provided' },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Invalid token' }
      }
    }
  })
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const fileRecord = await this.storageService.saveFile(file, req.user.id);

    return {
      message: 'File uploaded successfully',
      file: {
        id: fileRecord.id,
        filename: fileRecord.filename,
        originalName: fileRecord.originalName,
        size: fileRecord.size,
        mimeType: fileRecord.mimeType,
        url: fileRecord.url,
        createdAt: fileRecord.createdAt,
      },
    };
  }

  @Get()
  @ApiOperation({
    summary: 'List user files with pagination',
    description: 'Retrieves a paginated list of files owned by the authenticated user.'
  })
  @ApiResponse({
    status: 200,
    description: 'Files retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'file_123' },
              filename: { type: 'string', example: 'document.pdf' },
              originalName: { type: 'string', example: 'my-document.pdf' },
              size: { type: 'number', example: 1024000 },
              mimeType: { type: 'string', example: 'application/pdf' },
              url: { type: 'string', example: '/api/files/file_123/download' },
              isPublic: { type: 'boolean', example: false },
              createdAt: { type: 'string', format: 'date-time' }
            }
          }
        },
        meta: {
          type: 'object',
          properties: {
            total: { type: 'number', example: 50 },
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            totalPages: { type: 'number', example: 5 }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Invalid token' }
      }
    }
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
    example: 1
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default: 10, max: 100)',
    example: 10
  })
  async getUserFiles(
    @Request() req,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    if (page < 1 || limit < 1 || limit > 100) {
      throw new BadRequestException('Invalid pagination parameters');
    }

    return this.storageService.getUserFiles(req.user.id, page, limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get file details' })
  @ApiResponse({ status: 200, description: 'File details retrieved successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFileDetails(@Param('id') id: string, @Request() req) {
    return this.storageService.getFileById(id, req.user.id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download file' })
  @ApiResponse({ status: 200, description: 'File download initiated' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async downloadFile(@Param('id') id: string, @Request() req, @Res() res: Response) {
    const fileRecord = await this.storageService.getFileById(id, req.user.id);

    try {
      const fileBuffer = await fs.readFile(fileRecord.path);
      res.setHeader('Content-Type', fileRecord.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${fileRecord.originalName}"`);
      res.send(fileBuffer);
    } catch (error) {
      throw new BadRequestException('Error reading file');
    }
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update file metadata',
    description: 'Updates metadata for a specific file owned by the authenticated user.'
  })
  @ApiResponse({
    status: 200,
    description: 'File metadata updated successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'file_123' },
        filename: { type: 'string', example: 'document.pdf' },
        originalName: { type: 'string', example: 'updated-document.pdf' },
        size: { type: 'number', example: 1024000 },
        mimeType: { type: 'string', example: 'application/pdf' },
        isPublic: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'File not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'File not found' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - authentication required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Unauthorized' },
        error: { type: 'string', example: 'Invalid token' }
      }
    }
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - file not owned by user',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 403 },
        message: { type: 'string', example: 'Access denied to this file' },
        error: { type: 'string', example: 'Forbidden' }
      }
    }
  })
  async updateFileMetadata(
    @Param('id') id: string,
    @Body() updateData: UpdateFileMetadataDto,
    @Request() req,
  ) {
    return this.storageService.updateFileMetadata(id, req.user.id, updateData);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete file' })
  @ApiResponse({ status: 200, description: 'File deleted successfully' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async deleteFile(@Param('id') id: string, @Request() req) {
    const deleted = await this.storageService.deleteFile(id, req.user.id);

    if (!deleted) {
      throw new BadRequestException('File could not be deleted');
    }

    return { message: 'File deleted successfully' };
  }
}