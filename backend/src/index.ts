import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import config from '@/config/index.js';
import prisma from '@/config/database.js';
import { errorHandler } from '@/middlewares/errorHandler.js';
import routes from '@/routes/index.js';

const app: Express = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler
app.use(errorHandler);

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    app.listen(config.port, () => {
      console.log(`
╔════════════════════════════════════════════╗
║   Chatbot Saung Vibe - Backend Server      ║
╠════════════════════════════════════════════╣
║   🚀 Server running on port ${config.port}
║   🔧 Environment: ${config.nodeEnv}
║   🌐 CORS Origin: ${config.corsOrigin}
╚════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n📛 Shutting down gracefully...');
      await prisma.$disconnect();
      process.exit(0);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();

export default app;
