import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Swagger documentation setup
  const config = new DocumentBuilder()
    .setTitle('SaaS Starter API')
    .setDescription(`
      A comprehensive SaaS backend API built with NestJS.

      ## Features
      - **Authentication**: JWT-based authentication with role-based access control
      - **User Management**: Complete user lifecycle management
      - **File Storage**: Secure file upload, download, and management
      - **Billing**: Subscription and payment management (coming soon)
      - **System Monitoring**: Health checks, statistics, and system information

      ## Authentication
      Most endpoints require authentication. Use the \`/auth/login\` endpoint to obtain a JWT token,
      then include it in the Authorization header as \`Bearer <token>\`.

      ## Roles
      - **USER**: Standard user permissions
      - **ADMIN**: Administrative permissions for system management

      ## File Upload
      File uploads are supported via multipart/form-data. Maximum file size and allowed types
      can be configured in the storage service.

      ## Error Handling
      The API uses standard HTTP status codes and returns detailed error information in a consistent format.
    `)
    .setVersion('1.0.0')
    .setContact('API Support', 'https://yourcompany.com/support', 'support@yourcompany.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .setTermsOfService('https://yourcompany.com/terms')
    .addServer(process.env.NODE_ENV === 'production'
      ? 'https://api.yourcompany.com'
      : 'http://localhost:3000',
      process.env.NODE_ENV === 'production' ? 'Production server' : 'Development server'
    )
    .addServer('https://staging-api.yourcompany.com', 'Staging server')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth'
    )
    .addSecurityRequirements('JWT-auth')
    .setExternalDoc('Postman Collection', '/api-json')
    .addTag('auth', 'Authentication and authorization endpoints')
    .addTag('users', 'User management and administration')
    .addTag('files', 'File storage and management')
    .addTag('billing', 'Subscription and billing management')
    .addTag('api', 'System health and information endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
    customSiteTitle: 'SaaS Starter API Documentation',
    customCss: '.swagger-ui .topbar { display: none }',
  });

  // CORS configuration
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Global prefix for API routes
  app.setGlobalPrefix('api');

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
