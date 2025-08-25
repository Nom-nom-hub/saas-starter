import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';

@ApiTags('billing')
@Controller('billing')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('subscription')
  @ApiOperation({
    summary: 'Create a new subscription',
    description: 'Creates a new subscription for the authenticated user with the specified plan.'
  })
  @ApiResponse({
    status: 201,
    description: 'Subscription created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'sub_123456789' },
        status: { type: 'string', example: 'active' },
        planId: { type: 'string', example: 'plan_pro_monthly' },
        userId: { type: 'string', example: 'user_123' },
        createdAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Invalid plan ID or subscription already exists' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createSubscription(@Body() createSubscriptionDto: CreateSubscriptionDto) {
    // TODO: Get userId from JWT token
    const userId = 'user-123'; // Placeholder
    return this.billingService.createSubscription(userId, createSubscriptionDto.planId);
  }

  @Get('subscription')
  @ApiOperation({
    summary: 'Get user subscription',
    description: 'Retrieves the current subscription details for the authenticated user.'
  })
  @ApiResponse({
    status: 200,
    description: 'Subscription retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'sub_123456789' },
        status: { type: 'string', example: 'active', enum: ['active', 'canceled', 'past_due'] },
        planId: { type: 'string', example: 'plan_pro_monthly' },
        userId: { type: 'string', example: 'user_123' },
        currentPeriodStart: { type: 'string', format: 'date-time' },
        currentPeriodEnd: { type: 'string', format: 'date-time' },
        cancelAtPeriodEnd: { type: 'boolean', example: false }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'No active subscription found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'No active subscription found' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  })
  async getUserSubscription() {
    // TODO: Get userId from JWT token
    const userId = 'user-123'; // Placeholder
    return this.billingService.getUserSubscription(userId);
  }

  @Delete('subscription/:id')
  @ApiOperation({
    summary: 'Cancel subscription',
    description: 'Cancels an active subscription. The subscription will remain active until the end of the current billing period.'
  })
  @ApiResponse({
    status: 200,
    description: 'Subscription canceled successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Subscription will be canceled at the end of the current billing period' },
        subscription: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'sub_123456789' },
            status: { type: 'string', example: 'active' },
            cancelAtPeriodEnd: { type: 'boolean', example: true }
          }
        }
      }
    }
  })
  @ApiResponse({
    status: 404,
    description: 'Subscription not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Subscription not found' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  })
  async cancelSubscription(@Param('id') subscriptionId: string) {
    return this.billingService.cancelSubscription(subscriptionId);
  }

  @Get('payments')
  @ApiOperation({
    summary: 'Get payment history',
    description: 'Retrieves the payment history for the authenticated user with pagination support.'
  })
  @ApiResponse({
    status: 200,
    description: 'Payment history retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'pay_123456789' },
              amount: { type: 'number', example: 29.99 },
              currency: { type: 'string', example: 'usd' },
              status: { type: 'string', example: 'succeeded', enum: ['succeeded', 'failed', 'pending'] },
              description: { type: 'string', example: 'Pro Monthly Plan - August 2025' },
              createdAt: { type: 'string', format: 'date-time' },
              invoiceUrl: { type: 'string', example: 'https://pay.stripe.com/invoice/...' }
            }
          }
        },
        meta: {
          type: 'object',
          properties: {
            total: { type: 'number', example: 12 },
            page: { type: 'number', example: 1 },
            limit: { type: 'number', example: 10 },
            totalPages: { type: 'number', example: 2 }
          }
        }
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
  async getPaymentHistory() {
    // TODO: Get userId from JWT token
    const userId = 'user-123'; // Placeholder
    return this.billingService.getPaymentHistory(userId);
  }
}