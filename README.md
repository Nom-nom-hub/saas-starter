# SaaS Starter Kit

A comprehensive, production-ready SaaS starter kit built with **NestJS** (Backend) and **Next.js** (Frontend) featuring a complete admin dashboard, user management, file storage, and real-time capabilities.

![SaaS Starter Kit](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)

## 🚀 Features

### Core Features
- **🔐 Complete Authentication System** - JWT-based auth with role-based access control
- **👥 User Management** - Full CRUD operations with admin controls
- **📁 File Management** - Upload, download, organize with metadata
- **📊 Admin Dashboard** - Comprehensive admin panel with real-time stats
- **🔔 Real-time Notifications** - Live updates for system events
- **📝 Activity Logs** - Complete audit trail and system monitoring
- **💾 Database Backup** - Automated backup and maintenance tools
- **🎨 Modern UI** - Professional design with dark/light theme support

### Technical Features
- **Backend**: NestJS with TypeScript, PostgreSQL with Prisma ORM
- **Frontend**: Next.js 14 with React, TypeScript, Tailwind CSS
- **Authentication**: JWT with refresh tokens, role-based permissions
- **Database**: PostgreSQL with Prisma migrations
- **File Storage**: Local storage with metadata tracking
- **Real-time**: Server-Sent Events for live updates
- **UI Components**: shadcn/ui component library
- **State Management**: React Context API

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Features Overview](#features-overview)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Configuration](#configuration)
- [Admin Dashboard](#admin-dashboard)
- [API Documentation](#api-documentation)
- [Development Guide](#development-guide)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/nom-nom-hub/saas-starter.git
cd saas-starter-kit
```

### 2. Backend Setup
```bash
# Install backend dependencies
npm install

# Copy environment file
cp .env.example .env

# Configure your environment variables
nano .env

# Setup database
npx prisma migrate dev
npx prisma db seed

# Start backend server
npm run start:dev
```

### 3. Frontend Setup
```bash
# Navigate to frontend
cd frontend

# Install frontend dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Configure frontend environment
nano .env.local

# Start frontend server
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Admin Dashboard**: http://localhost:3000/admin

## 🎯 Features Overview

### 🔐 Authentication & Security
- **JWT Authentication** with access and refresh tokens
- **Role-based Access Control** (Admin, User roles)
- **Password hashing** with bcrypt
- **Email verification** system
- **Password reset** functionality
- **Session management** and timeout handling

### 👥 User Management (Admin Only)
- **User listing** with search and pagination
- **Create/Edit users** with role assignment
- **Bulk operations** for user management
- **User activity tracking**
- **Email verification status** management

### 📁 File Management
- **Drag & drop upload** with progress tracking
- **File organization** with metadata storage
- **Bulk file operations** (delete, move, rename)
- **File type validation** and size limits
- **Public/private file sharing**
- **Download tracking** and access logs

### 📊 Admin Dashboard
- **Real-time statistics** (users, files, storage, sessions)
- **System health monitoring**
- **Activity logs** with filtering and search
- **Database backup** and maintenance tools
- **System settings** configuration
- **Notification center** with real-time updates

### 🔔 Real-time Features
- **Live notifications** for system events
- **Real-time dashboard updates**
- **Server-Sent Events** implementation
- **Connection status** monitoring
- **Auto-reconnection** handling

## 📁 Project Structure

```
saas-starter-kit/
├── frontend/                    # Next.js Frontend
│   ├── src/
│   │   ├── app/                 # Next.js App Router
│   │   │   ├── admin/          # Admin dashboard pages
│   │   │   │   ├── users/      # User management
│   │   │   │   ├── files/      # File management
│   │   │   │   ├── settings/   # System settings
│   │   │   │   └── logs/       # Activity logs
│   │   │   ├── dashboard/      # User dashboard
│   │   │   └── auth/           # Authentication pages
│   │   ├── components/         # Reusable components
│   │   │   ├── admin/          # Admin-specific components
│   │   │   ├── auth/           # Auth components
│   │   │   └── ui/             # UI component library
│   │   └── lib/                # Utilities and services
│   │       ├── admin-api.ts    # Admin API client
│   │       ├── realtime.ts     # Real-time service
│   │       └── auth-context.tsx # Auth context
│   └── public/                 # Static assets
├── src/                        # NestJS Backend
│   ├── auth/                   # Authentication module
│   │   ├── guards/             # Auth guards
│   │   ├── strategies/         # Auth strategies
│   │   └── dto/                # Auth DTOs
│   ├── users/                  # User management module
│   ├── storage/                # File storage module
│   ├── billing/                # Billing module
│   ├── common/                 # Common utilities
│   ├── db/                     # Database configuration
│   └── api/                    # API endpoints
├── prisma/                     # Database schema
├── uploads/                    # File upload directory
└── test/                       # Test files
```

## ⚙️ Setup & Installation

### Environment Configuration

#### Backend (.env)
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/saas_db"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-token-secret"

# Email Configuration (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Frontend URL
FRONTEND_URL="http://localhost:3000"

# File Upload Configuration
MAX_FILE_SIZE="10485760"  # 10MB
UPLOAD_DESTINATION="./uploads"
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_APP_NAME="SaaS Starter Kit"
```

### Database Setup

1. **Create PostgreSQL database**
```sql
CREATE DATABASE saas_db;
```

2. **Run Prisma migrations**
```bash
npx prisma migrate dev
```

3. **Seed the database** (optional)
```bash
npx prisma db seed
```

### First Admin User

After setup, create your first admin user:

```bash
# Use the registration endpoint
POST /auth/register
{
  "email": "admin@example.com",
  "password": "your-secure-password"
}

# Then manually update the user role in the database
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
```

## 🎛️ Admin Dashboard

### Accessing Admin Panel
Navigate to `/admin` in your application. Only users with `ADMIN` role can access the admin dashboard.

### Admin Features

#### User Management
- **View all users** with pagination and search
- **Create new users** with role assignment
- **Edit user details** and permissions
- **Delete users** with confirmation
- **Bulk user operations**

#### File Management
- **Browse all files** across the platform
- **Upload files** on behalf of users
- **Delete files** with confirmation
- **Bulk file operations** (select and delete multiple)
- **File metadata** viewing and editing

#### System Settings
- **API key configuration** for external services
- **Storage settings** (limits, providers)
- **Email configuration** (SMTP settings)
- **Security policies** (password requirements, MFA)
- **Feature flags** and system preferences

#### Activity Logs
- **View system events** and user actions
- **Filter by event type** (user actions, system events, security)
- **Search logs** by user or action
- **Export logs** for compliance

#### Database Management
- **Create backups** (full or incremental)
- **View backup history** with download links
- **Run maintenance tasks** (optimize, repair, cleanup)
- **Monitor system health**

### Real-time Notifications
The admin dashboard includes real-time notifications for:
- New user registrations
- File uploads
- System backups
- Security events
- Admin actions

## 📚 API Documentation

### Authentication Endpoints

#### POST /auth/register
Register a new user account.
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

#### POST /auth/login
Authenticate user and receive tokens.
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

#### GET /auth/me
Get current user profile (requires authentication).

### User Management (Admin Only)

#### GET /api/users
Get paginated list of users.
- Query params: `page`, `limit`

#### GET /api/users/:id
Get specific user details.

#### PUT /api/users/:id
Update user information.

#### PUT /api/users/:id/role
Update user role.
```json
{
  "role": "ADMIN"
}
```

#### DELETE /api/users/:id
Delete user account.

### File Management

#### POST /api/files/upload
Upload a file (multipart/form-data).

#### GET /api/files
Get user's files with pagination.

#### GET /api/files/:id
Get file details.

#### GET /api/files/:id/download
Download file.

#### PUT /api/files/:id
Update file metadata.

#### DELETE /api/files/:id
Delete file.

### System Endpoints (Admin Only)

#### GET /api/system/stats
Get system statistics.

#### GET /api/system/settings
Get system settings.

#### PUT /api/system/settings
Update system settings.

#### GET /api/system/logs
Get activity logs.

## 🛠️ Development Guide

### Running in Development

#### Backend Development
```bash
# Watch mode with auto-reload
npm run start:dev

# Debug mode
npm run start:debug

# Build for production
npm run build
```

#### Frontend Development
```bash
cd frontend

# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### Code Organization

#### Backend Structure
- **Modules**: Each feature has its own module (auth, users, storage, etc.)
- **Controllers**: Handle HTTP requests and responses
- **Services**: Business logic and data operations
- **DTOs**: Data transfer objects for API validation
- **Guards**: Authentication and authorization logic

#### Frontend Structure
- **App Router**: Next.js 14 app directory structure
- **Components**: Reusable UI components with TypeScript
- **API Integration**: Centralized API client with error handling
- **State Management**: React Context for global state
- **Styling**: Tailwind CSS with shadcn/ui components

### Adding New Features

1. **Backend Feature**:
   - Create module directory in `src/`
   - Implement controller, service, and DTOs
   - Add routes to app module
   - Update database schema if needed

2. **Frontend Feature**:
   - Create page in `frontend/src/app/`
   - Build components in `frontend/src/components/`
   - Add API calls to `frontend/src/lib/admin-api.ts`
   - Update navigation and routing

### Testing

```bash
# Backend tests
npm run test
npm run test:watch
npm run test:cov

# Frontend tests (if implemented)
cd frontend
npm run test
```

## 🚀 Deployment

### Environment Setup

#### Production Environment Variables
```env
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@host:5432/db"
JWT_SECRET="your-production-jwt-secret"
FRONTEND_URL="https://yourdomain.com"
```

### Build Process

#### Backend Build
```bash
npm run build
npm run start:prod
```

#### Frontend Build
```bash
cd frontend
npm run build
npm start
```

### Docker Deployment

#### Docker Compose
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/saas_db
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://app:3001

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=saas_db
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

#### Docker Commands
```bash
# Build and run
docker-compose up --build

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f
```

### Production Checklist
- [ ] Configure production database
- [ ] Set secure JWT secrets
- [ ] Configure domain and SSL certificates
- [ ] Set up file storage (AWS S3, Cloudinary, etc.)
- [ ] Configure email service (SendGrid, AWS SES, etc.)
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy
- [ ] Set up CI/CD pipeline
- [ ] Configure environment-specific settings

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure code passes linting

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check this README and inline code comments
- **Issues**: Open GitHub issues for bugs and feature requests
- **Discussions**: Use GitHub Discussions for questions

## 🔄 Changelog

### Version 1.0.0
- ✅ Complete admin dashboard with user management
- ✅ File management system with bulk operations
- ✅ Real-time notifications and activity logs
- ✅ Database backup and maintenance tools
- ✅ Authentication system with role-based access
- ✅ Modern UI with responsive design
- ✅ API documentation and development guide

---

**Built with ❤️ using NestJS, Next.js, and PostgreSQL**
