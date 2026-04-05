# Chatbot Saung Vibe - Backend

Backend API untuk aplikasi Chatbot Saung Vibe menggunakan Express.js, TypeScript, Prisma, dan MySQL.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
```

Edit `.env` dengan konfigurasi database dan API key Anda:
```env
DATABASE_URL=mysql://user:password@localhost:3306/chatbot_saung_vibe
PORT=5000
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_api_key
```

### 3. Setup Database
```bash
# Generate Prisma Client
npm run prisma:generate

# Create and run migrations
npm run prisma:migrate:dev
```

### 4. Run Development Server
```bash
npm run dev
```

Server akan berjalan di `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/              # Configuration files
│   │   ├── index.ts         # Environment config
│   │   └── database.ts      # Prisma client
│   ├── controllers/          # Business logic (to be implemented)
│   ├── routes/              # API routes
│   │   └── index.ts         # Main router
│   ├── middlewares/         # Express middlewares
│   │   ├── auth.ts          # Authentication middleware
│   │   └── errorHandler.ts  # Error handling
│   ├── utils/               # Helper functions
│   │   ├── password.ts      # Password hashing
│   │   ├── jwt.ts           # JWT utilities
│   │   └── response.ts      # Response helpers
│   ├── types/               # TypeScript types
│   │   └── index.ts         # Type definitions
│   └── index.ts             # Application entry point
├── package.json             # Dependencies
├── tsconfig.json            # TypeScript config
├── .env.example             # Environment template
├── .eslintrc.json           # ESLint config
├── .prettierrc               # Code formatter config
└── README.md                # This file
```

## 📦 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run production server |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate:dev` | Create database migrations |
| `npm run prisma:migrate:deploy` | Deploy migrations |
| `npm run prisma:studio` | Open Prisma Studio (GUI) |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT
- **Security**: bcryptjs for password hashing
- **API Format**: REST with JSON

## 🔐 Built-in Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcryptjs
- ✅ CORS support
- ✅ Error handling middleware
- ✅ Environment configuration
- ✅ TypeScript strict mode
- ✅ ESLint & Prettier setup

## 📖 API Endpoints

Health check endpoint sudah tersedia:
- `GET /api/health` - Server health check

Endpoints berikutnya akan ditambahkan:
- Authentication (Login/Register)
- User management
- Chat conversations
- Messages
- Admin settings
- Gemini AI integration

## 🔄 Database

Menggunakan Prisma ORM dengan MySQL. Schema sudah didefinisikan di [prisma/schema.prisma](../prisma/schema.prisma)

Tabel yang tersedia:
- `users` - User accounts with roles
- `app_settings` - Admin settings
- `chat_limits` - Per-user chat limits
- `conversations` - Chat conversations
- `messages` - Chat messages

## 📋 Development Tips

1. **Hot Reload**: Development server menggunakan tsx watch untuk auto-reload
2. **Type Safety**: Strict TypeScript mode untuk type safety maksimal
3. **Code Formatting**: Run `npm run format` sebelum commit
4. **Linting**: Run `npm run lint` untuk check code quality

## 🚨 Environment Variables

Required variables:
- `DATABASE_URL` - MySQL connection string
- `JWT_SECRET` - Secret key untuk JWT signing
- `GEMINI_API_KEY` - Google Gemini API key

Optional variables:
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment mode (development/production)
- `CORS_ORIGIN` - CORS allowed origin
- `JWT_EXPIRE` - Token expiration time

## 📝 Additional Resources

- [Setup Guide](./SETUP.md) - Detailed setup instructions
- [Database Schema](../database/schema.sql) - SQL schema
- [Prisma Schema](../prisma/schema.prisma) - Prisma ORM schema
- [Requirements](../specs/00-requirement.md) - Project requirements

---

Backend setup siap untuk development! 🎉
