# NestJS Production Boilerplate

A comprehensive, production-ready NestJS boilerplate with MongoDB, JWT authentication, Role-Based Access Control (RBAC), advanced logging, and security features.

## 🚀 Features

- **MongoDB Integration** with Mongoose ODM
- **JWT Authentication** with access and refresh tokens
- **Role-Based Access Control (RBAC)** with custom guards and decorators
- **Advanced Logging** with Winston (file rotation + MongoDB storage)
- **Global Exception Handling** with custom error responses
- **Input Validation** using class-validator and DTOs
- **Security Features** (Helmet, CORS, Rate Limiting)
- **Automated Log Cleanup** with cron jobs
- **TypeScript** with strict configuration
- **Production-Ready** setup with comprehensive error handling

## 📦 Tech Stack

- **Framework**: NestJS 10.x
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + Passport
- **Logging**: Winston with daily rotation
- **Validation**: class-validator
- **Security**: Helmet, CORS, Rate Limiting
- **Task Scheduling**: @nestjs/schedule
- **Language**: TypeScript

## 🛠️ Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd nestjs-boilerplate
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
```

4. **Database Setup**
- Install MongoDB locally or use MongoDB Atlas
- Update `MONGODB_URI` in your `.env` file

5. **Start the application**
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 🔧 Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/nestjs-boilerplate
MONGODB_DB_NAME=nestjs-boilerplate

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=7d

# Server
PORT=8080
NODE_ENV=development

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_TO_CONSOLE=true
LOG_TO_FILE=true
LOG_TO_MONGODB=true

# CORS
CORS_ORIGIN=http://localhost:8080

# Security
HELMET_ENABLED=true
```

## 🏗️ Project Structure

```
src/
├── auth/                    # Authentication module
│   ├── dto/                 # Data transfer objects
│   ├── schemas/             # MongoDB schemas
│   ├── strategies/          # Passport strategies
│   ├── auth.controller.ts   # Auth endpoints
│   ├── auth.service.ts      # Auth business logic
│   └── auth.module.ts       # Auth module
├── users/                   # Users module
│   ├── users.controller.ts  # User endpoints
│   ├── users.service.ts     # User business logic
│   └── users.module.ts      # User module
├── logger/                  # Logging module
│   ├── schemas/             # Log schemas
│   ├── logger.service.ts    # Winston logger
│   ├── log-cleanup.service.ts # Cron job for log cleanup
│   └── logger.module.ts     # Logger module
├── common/                  # Shared utilities
│   ├── decorators/          # Custom decorators
│   ├── guards/              # Authentication guards
│   ├── filters/             # Exception filters
│   └── interfaces/          # TypeScript interfaces
├── config/                  # Configuration
│   └── configuration.ts     # Environment config
├── app.module.ts            # Root module
├── app.controller.ts        # Root controller
├── app.service.ts           # Root service
└── main.ts                  # Application entry point
```

## 🔐 Authentication & Authorization

### User Roles

The application supports three user roles:

- **ADMIN**: Full access to all resources
- **DOCTOR**: Access to user profiles and medical data
- **USER**: Basic access to own profile

### API Endpoints

#### Authentication

```bash
# Sign up
POST /api/v1/auth/signup
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "roles": ["user"]  # optional, defaults to ["user"]
}

# Sign in
POST /api/v1/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

# Refresh token
POST /api/v1/auth/refresh
{
  "refreshToken": "your-refresh-token"
}

# Logout
POST /api/v1/auth/logout
# Requires: Authorization: Bearer <access-token>

# Get profile
GET /api/v1/auth/profile
# Requires: Authorization: Bearer <access-token>
```

#### Users (Protected Routes)

```bash
# Get all users (ADMIN only)
GET /api/v1/users
# Requires: Authorization: Bearer <access-token>
# Requires: Role: ADMIN

# Get current user profile (Any authenticated user)
GET /api/v1/users/me
# Requires: Authorization: Bearer <access-token>

# Get user stats (ADMIN only)
GET /api/v1/users/stats
# Requires: Authorization: Bearer <access-token>
# Requires: Role: ADMIN

# Get user by ID (ADMIN or DOCTOR)
GET /api/v1/users/:id
# Requires: Authorization: Bearer <access-token>
# Requires: Role: ADMIN or DOCTOR

# Deactivate user (ADMIN only)
PATCH /api/v1/users/:id/deactivate
# Requires: Authorization: Bearer <access-token>
# Requires: Role: ADMIN

# Activate user (ADMIN only)
PATCH /api/v1/users/:id/activate
# Requires: Authorization: Bearer <access-token>
# Requires: Role: ADMIN
```

## 🧪 Testing the Application

### 1. Create an Admin User

```bash
curl -X POST http://localhost:8080/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "adminpass123",
    "firstName": "Admin",
    "lastName": "User",
    "roles": ["admin"]
  }'
```

### 2. Create a Regular User

```bash
curl -X POST http://localhost:8080/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "userpass123",
    "firstName": "Regular",
    "lastName": "User"
  }'
```

### 3. Login as Admin

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "adminpass123"
  }'
```

Save the `accessToken` from the response.

### 4. Test Protected Routes

```bash
# Get all users (should work with admin token)
curl -X GET http://localhost:8080/api/v1/users \
  -H "Authorization: Bearer YOUR_ADMIN_ACCESS_TOKEN"

# Get user stats (should work with admin token)
curl -X GET http://localhost:8080/api/v1/users/stats \
  -H "Authorization: Bearer YOUR_ADMIN_ACCESS_TOKEN"

# Try accessing admin route with user token (should fail)
curl -X GET http://localhost:8080/api/v1/users \
  -H "Authorization: Bearer YOUR_USER_ACCESS_TOKEN"
```

### 5. Test Rate Limiting

```bash
# Make multiple requests quickly to test rate limiting
for i in {1..10}; do
  curl -X GET http://localhost:8080/api/v1/health
done
```

## 📊 Logging System

The application uses Winston for comprehensive logging:

- **Console Logging**: Colored output for development
- **File Logging**: Daily rotating files with 7-day retention
- **MongoDB Logging**: Error logs stored in `server_logs` collection
- **Automatic Cleanup**: Cron job removes logs older than 7 days

### Log Levels

- `error`: Critical errors logged to all transports
- `warn`: Warning messages
- `info`: General information
- `debug`: Debug information (development only)

## 🔒 Security Features

- **Helmet**: Security headers protection
- **CORS**: Cross-origin resource sharing configuration
- **Rate Limiting**: 100 requests per 15 minutes by default
- **Input Validation**: Comprehensive DTO validation
- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Security**: Separate secrets for access and refresh tokens

## 🗄️ Database Schema

### Users Collection

```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  firstName: String,
  lastName: String,
  roles: [String], // ['admin', 'doctor', 'user']
  isActive: Boolean,
  lastLogin: Date,
  refreshToken: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Server Logs Collection

```javascript
{
  _id: ObjectId,
  level: String,
  message: String,
  meta: Object,
  timestamp: Date,
  stack: String,
  hostname: String,
  service: String
}
```

## 🔧 Development

### Available Scripts

```bash
# Development
npm run start:dev

# Production build
npm run build

# Production start
npm run start:prod

# Run tests
npm run test

# Run e2e tests
npm run test:e2e

# Lint code
npm run lint

# Format code
npm run format
```

### Adding New Roles

1. Update the `Role` enum in `src/common/interfaces/role.interface.ts`
2. Add the new role to user signup validation
3. Update route guards as needed

### Adding New Protected Routes

1. Use the `@Roles()` decorator
2. Apply `JwtAuthGuard` and `RolesGuard`
3. Example:

```typescript
@Get('sensitive-data')
@Roles(Role.ADMIN, Role.DOCTOR)
@UseGuards(JwtAuthGuard, RolesGuard)
async getSensitiveData() {
  // Only ADMIN and DOCTOR can access
}
```

## 📈 Performance Considerations

- MongoDB indexes on email and roles fields
- JWT tokens cached for better performance
- Daily log rotation to prevent disk space issues
- Bcrypt salt rounds optimized for security vs performance

## 🚀 Production Deployment

1. **Environment Variables**: Set production values
2. **Database**: Use MongoDB Atlas or dedicated MongoDB server
3. **Secrets**: Generate strong JWT secrets
4. **Logging**: Configure log levels appropriately
5. **CORS**: Set specific origins for production
6. **Rate Limiting**: Adjust limits based on usage patterns

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions, please open an issue on the GitHub repository.

---

Built with ❤️ using NestJS, MongoDB, and TypeScript. 