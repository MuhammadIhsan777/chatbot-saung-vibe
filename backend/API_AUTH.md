# Authentication API Routes

## Overview
Authentication routes untuk login, register, dan user management.

## Endpoints

### 1. Register User
**POST** `/api/auth/register`

Register user baru dengan username, email, dan password.

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (400/409):**
```json
{
  "success": false,
  "message": "Validation error",
  "error": "All fields are required"
}
```

### 2. Login User
**POST** `/api/auth/login`

Login dengan username dan password.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "username": "john_doe",
      "email": "john@example.com",
      "role": "user",
      "chatLimit": {
        "id": 1,
        "userId": 1,
        "maxConversations": 10,
        "currentConversations": 0
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials",
  "error": "User not found"
}
```

### 3. Get Current User
**GET** `/api/auth/me`

Get data user yang sedang login (membutuhkan token).

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "User data retrieved",
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "isActive": true,
    "chatLimit": {
      "id": 1,
      "userId": 1,
      "maxConversations": 10,
      "currentConversations": 0
    }
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "message": "User not authenticated",
  "error": "Unauthorized"
}
```

## Authentication Flow

### Untuk Frontend
1. User melakukan register atau login
2. Backend mengembalikan JWT token
3. Frontend menyimpan token di localStorage atau sessionStorage
4. Untuk setiap request yang memerlukan authentication, kirim token di header:
   ```
   Authorization: Bearer <token>
   ```
5. Backend akan verify token menggunakan auth middleware

### Default Credentials

Admin user dibuat otomatis saat seed database:
- **Username:** admin
- **Password:** admin123
- **Email:** admin@saungvibe.local

## Setup Instructions

1. **Setup Database**
   ```bash
   npm run prisma:migrate:dev
   ```

2. **Seed Database (Create Admin & Sample User)**
   ```bash
   npm run prisma:seed
   ```

3. **Update .env**
   ```env
   DATABASE_URL=mysql://root:password@localhost:3306/chatbot_saung_vibe
   JWT_SECRET=your_super_secret_jwt_key_here
   CORS_ORIGIN=http://localhost:5173
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "passwordConfirm": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <your_token>"
```

## Validation Rules

### Register
- **Username:** Required, unique, no validation on format
- **Email:** Required, unique, valid email format
- **Password:** Required, minimum 6 characters
- **Password Confirm:** Must match password field

### Login
- **Username:** Required
- **Password:** Required

## Response Codes

| Code | Description |
|------|-------------|
| 200 | Success (Login, Get User) |
| 201 | Success (Register) |
| 400 | Validation error |
| 401 | Unauthorized (Invalid credentials, no token) |
| 403 | Forbidden (Account deactivated) |
| 404 | Not found (User not found) |
| 409 | Conflict (Username/Email already exists) |
| 500 | Server error |

---
Last Updated: 2026-04-05
