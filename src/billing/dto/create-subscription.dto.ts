import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class CreateSubscriptionDto {
  @ApiProperty({
    description: 'Subscription plan ID',
    example: 'plan_pro_monthly',
  })
  @IsString()
  @IsNotEmpty()
  planId: string;
}