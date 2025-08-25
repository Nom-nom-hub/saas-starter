import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { UsersService } from '../users/users.service';
import { StorageService } from '../storage/storage.service';
import { PrismaService } from '../db/prisma.service';

@ApiTags('api')
@Controller()
export class ApiController {
  constructor(private prismaService: PrismaService) {}

  @Get('health')
  @ApiOperation({
    summary: 'Health check endpoint',
    description: 'Basic health check to verify the API is running and accessible.'
  })
  @ApiResponse({
    status: 200,
    description: 'API is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        timestamp: { type: 'string', format: 'date-time', example: '2025-08-24T22:30:00.000Z' },
        uptime: { type: 'number', example: 3600.5, description: 'Server uptime in seconds' }
      }
    }
  })
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Get('info')
  @ApiOperation({
    summary: 'API information',
    description: 'Detailed information about the API including version, environment, and system details.'
  })
  @ApiResponse({
    status: 200,
    description: 'API information retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'SaaS Starter API' },
        version: { type: 'string', example: '1.0.0' },
        description: { type: 'string', example: 'A scalable SaaS backend built with NestJS' },
        environment: { type: 'string', example: 'development' },
        nodeVersion: { type: 'string', example: 'v18.17.0' },
        platform: { type: 'string', example: 'linux' },
        architecture: { type: 'string', example: 'x64' },
        uptime: { type: 'number', example: 3600.5, description: 'Server uptime in seconds' }
      }
    }
  })
  getInfo() {
    return {
      name: 'SaaS Starter API',
      version: '1.0.0',
      description: 'A scalable SaaS backend built with NestJS',
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
      uptime: process.uptime(),
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('stats')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'System statistics',
    description: 'Comprehensive system statistics including user metrics, file storage info, and system performance data. Requires admin privileges.'
  })
  @ApiResponse({
    status: 200,
    description: 'System statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        users: {
          type: 'object',
          properties: {
            total: { type: 'number', example: 150 },
            admin: { type: 'number', example: 3 },
            verified: { type: 'number', example: 120 },
            recent: { type: 'number', example: 25, description: 'Users created in last 30 days' }
          }
        },
        files: {
          type: 'object',
          properties: {
            total: { type: 'number', example: 1250 },
            totalSize: { type: 'number', example: 524288000, description: 'Total size in bytes' },
            averageSize: { type: 'number', example: 419430, description: 'Average file size in bytes' }
          }
        },
        system: {
          type: 'object',
          properties: {
            uptime: { type: 'number', example: 86400, description: 'System uptime in seconds' },
            memory: {
              type: 'object',
              properties: {
                rss: { type: 'number', example: 128, description: 'Resident Set Size in MB' },
                heapTotal: { type: 'number', example: 64, description: 'Total heap size in MB' },
                heapUsed: { type: 'number', example: 32, description: 'Used heap size in MB' },
                external: { type: 'number', example: 8, description: 'External memory in MB' }
              }
            },
            timestamp: { type: 'string', format: 'date-time', example: '2025-08-24T22:30:00.000Z' }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 403,
    description: 'Insufficient permissions - admin role required',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 403 },
        message: { type: 'string', example: 'Forbidden resource' },
        error: { type: 'string', example: 'Forbidden' }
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
  async getStats() {
    try {
      // Get user statistics
      const [totalUsers, adminUsers, verifiedUsers, recentUsers] = await Promise.all([
        this.prismaService.user.count(),
        this.prismaService.user.count({ where: { role: 'ADMIN' } }),
        this.prismaService.user.count({ where: { isEmailVerified: true } }),
        this.prismaService.user.count({
          where: {
            createdAt: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
            },
          },
        }),
      ]);

      // Get file statistics
      const [totalFiles, totalFileSize] = await Promise.all([
        this.prismaService.file.count(),
        this.prismaService.file.aggregate({
          _sum: {
            size: true,
          },
        }),
      ]);

      // Get system memory info
      const memUsage = process.memoryUsage();

      return {
        users: {
          total: totalUsers,
          admin: adminUsers,
          verified: verifiedUsers,
          recent: recentUsers,
        },
        files: {
          total: totalFiles,
          totalSize: totalFileSize._sum.size || 0,
          averageSize: totalFiles > 0 ? Math.round((totalFileSize._sum.size || 0) / totalFiles) : 0,
        },
        system: {
          uptime: process.uptime(),
          memory: {
            rss: Math.round(memUsage.rss / 1024 / 1024), // MB
            heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024), // MB
            heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024), // MB
            external: Math.round(memUsage.external / 1024 / 1024), // MB
          },
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}