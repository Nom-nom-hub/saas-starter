import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BillingModule } from './billing/billing.module';
import { StorageModule } from './storage/storage.module';
import { CommonModule } from './common/common.module';
import { ApiController } from './api/api.controller';
import { PrismaService } from './db/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    UsersModule,
    BillingModule,
    StorageModule,
    CommonModule,
  ],
  controllers: [AppController, ApiController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
