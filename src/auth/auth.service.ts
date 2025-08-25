import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../db/prisma.service';
import * as bcrypt from 'bcryptjs';
type UserRole = 'ADMIN' | 'USER';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return null;
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return null;
      }

      const { password: _, ...result } = user;
      return result;
    } catch (error) {
      throw new BadRequestException('Error validating user credentials');
    }
  }

  async validateUserById(id: string): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!user) {
        return null;
      }

      const { password: _, ...result } = user;
      return result;
    } catch (error) {
      throw new BadRequestException('Error validating user');
    }
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
      secret: this.configService.get<string>('JWT_SECRET'),
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }

  async register(email: string, password: string): Promise<any> {
    try {
      // Check if user already exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Hash password with salt rounds of 12
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create new user
      const user = await this.prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          role: 'USER', // Default role
        },
      });

      const { password: _, ...userWithoutPassword } = user;
      return this.login(userWithoutPassword);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException('Error creating user account');
    }
  }

  async refreshToken(refreshToken: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return this.login(user);
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          role: true,
          isEmailVerified: true,
          createdAt: true,
          updatedAt: true,
          files: {
            select: {
              id: true,
              filename: true,
              originalName: true,
              size: true,
              createdAt: true,
            },
            orderBy: {
              createdAt: 'desc',
            },
            take: 5, // Recent files
          },
          _count: {
            select: {
              files: true,
            },
          },
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return user;
    } catch (error) {
      throw new BadRequestException('Error retrieving user profile');
    }
  }

  async verifyEmail(token: string): Promise<any> {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          emailVerificationToken: token,
          emailVerificationExpires: {
            gt: new Date(),
          },
        },
      });

      if (!user) {
        throw new BadRequestException('Invalid or expired verification token');
      }

      // Mark email as verified
      const updatedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          isEmailVerified: true,
          emailVerificationToken: null,
          emailVerificationExpires: null,
        },
        select: {
          id: true,
          email: true,
          role: true,
          isEmailVerified: true,
        },
      });

      return {
        message: 'Email verified successfully',
        user: updatedUser,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Error verifying email');
    }
  }

  async resendVerificationEmail(email: string): Promise<any> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      if (user.isEmailVerified) {
        throw new BadRequestException('Email is already verified');
      }

      // Generate new verification token
      const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerificationToken: verificationToken,
          emailVerificationExpires: verificationTokenExpiry,
        },
      });

      // In a real application, you would send an email with the verification token
      console.log(`Verification token for ${email}: ${verificationToken}`);

      return {
        message: 'Verification email sent successfully',
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Error sending verification email');
    }
  }

  async logout(userId: string): Promise<any> {
    try {
      // In a real application with refresh tokens stored in database,
      // you would invalidate the refresh token here
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          refreshToken: null,
          refreshTokenExpires: null,
        },
      });

      return {
        message: 'Logged out successfully',
      };
    } catch (error) {
      throw new BadRequestException('Error logging out');
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new BadRequestException('Current password is incorrect');
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 12);

      await this.prisma.user.update({
        where: { id: userId },
        data: { password: hashedNewPassword },
      });
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Error changing password');
    }
  }

  async forgotPassword(email: string): Promise<void> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        // Don't reveal if user exists or not
        return;
      }

      // Generate a simple reset token (in production, use a more secure method)
      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

      // Store reset token in user record (you might want to create a separate table for this)
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          // Note: You should add resetToken and resetTokenExpiry fields to your User model
          // For now, we'll simulate this functionality
        },
      });

      // In a real application, you would send an email with the reset token
      console.log(`Password reset token for ${email}: ${resetToken}`);
    } catch (error) {
      throw new BadRequestException('Error processing password reset request');
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      // In a real application, you would validate the token against the database
      // For this implementation, we'll accept any token for demonstration
      const hashedNewPassword = await bcrypt.hash(newPassword, 12);

      // You would need to find the user by the reset token and check expiry
      // For now, we'll simulate this
      // const user = await this.prisma.user.findFirst({
      //   where: {
      //     resetToken: token,
      //     resetTokenExpiry: { gt: new Date() },
      //   },
      // });

      // if (!user) {
      //   throw new BadRequestException('Invalid or expired reset token');
      // }

      // await this.prisma.user.update({
      //   where: { id: user.id },
      //   data: {
      //     password: hashedNewPassword,
      //     resetToken: null,
      //     resetTokenExpiry: null,
      //   },
      // });

      console.log(`Password reset for token: ${token}`);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Error resetting password');
    }
  }
}