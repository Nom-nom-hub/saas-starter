import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, IsEnum } from 'class-validator';

export type UserRole = 'ADMIN' | 'USER';

export class UpdateUserDto {
  @ApiPropertyOptional({
    description: 'User email address',
    example: 'user@example.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'User role',
    example: 'USER',
    enum: ['ADMIN', 'USER'],
  })
  @IsOptional()
  @IsEnum(['ADMIN', 'USER'])
  role?: UserRole;
}

export class UpdateUserRoleDto {
  @ApiProperty({
    description: 'User role to assign',
    example: 'ADMIN',
    enum: ['ADMIN', 'USER'],
  })
  @IsEnum(['ADMIN', 'USER'])
  role: UserRole;
}