import express, { Application } from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// Load environment variables
dotenv.config();

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import { securityHeaders } from './middleware/securityHeaders';
import rateLimiters from './middleware/rateLimiter';

// Import routes
import authRoutes from './routes/auth.routes';
import postRoutes from './routes/post.routes';
import userRoutes from './routes/user.routes';
import analyticsRoutes from './routes/analytics.routes';
import aiRoutes from './routes/routes';
import reportRoutes from './routes/report.routes';

// Import socket configuration
import { initializeSocket } from './socket/socket';

// Import logger
import logger from './utils/logger';

// Import database connection
import { connectDB } from './config/database';

class Server {
  public app: Application;
  public httpServer: ReturnType<typeof createServer>;
  public io: SocketIOServer;
  private port: string | number;

  constructor() {
    this.app = express();
    this.httpServer = createServer(this.app);
    this.port = process.env.PORT || 5000;
    
    // Initialize Socket.IO with security
    this.io = new SocketIOServer(this.httpServer, {
      cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
        methods: ['GET', 'POST'],
      },
      pingTimeout: parseInt(process.env.WS_PING_TIMEOUT || '60000'),
      pingInterval: parseInt(process.env.WS_PING_INTERVAL || '25000'),
      maxHttpBufferSize: 1e6, // 1MB limit for messages
      transports: ['websocket', 'polling'],
    });

    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
    this.initializeSocketHandlers();
  }

  private initializeMiddleware(): void {
    // Security headers
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
        },
      },
      crossOriginEmbedderPolicy: false,
    }));

    // Custom security headers
    this.app.use(securityHeaders);

    // CORS configuration
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'];
    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(new Error('Not allowed by CORS'));
          }
        },
        credentials: true,
        optionsSuccessStatus: 200,
      })
    );

    // Body parsing with size limits
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Cookie parser
    this.app.use(cookieParser(process.env.COOKIE_SECRET));

    // Compression
    this.app.use(compression());

    // Data sanitization against NoSQL injection
    this.app.use(mongoSanitize());

    // Prevent parameter pollution
    this.app.use(hpp());

    // Request logging
    this.app.use(requestLogger);

    // Trust proxy (for rate limiting behind reverse proxy)
    this.app.set('trust proxy', 1);
  }

  private initializeRoutes(): void {
    const apiPrefix = `/api/${process.env.API_VERSION || 'v1'}`;

    // Health check
    this.app.get('/health', (_req, res) => {
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV,
      });
    });

    // API routes with rate limiting
    this.app.use(`${apiPrefix}/auth`, rateLimiters.authLimiter, authRoutes);
    this.app.use(`${apiPrefix}/posts`, rateLimiters.apiLimiter, postRoutes);
    this.app.use(`${apiPrefix}/users`, rateLimiters.apiLimiter, userRoutes);
    this.app.use(`${apiPrefix}/analytics`, rateLimiters.apiLimiter, analyticsRoutes);
    this.app.use(`${apiPrefix}/ai`, rateLimiters.aiLimiter, aiRoutes);
    this.app.use(`${apiPrefix}/reports`, rateLimiters.apiLimiter, reportRoutes);

    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use(errorHandler);
  }

  private initializeSocketHandlers(): void {
    initializeSocket(this.io);
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      await connectDB();

      // Start server
      this.httpServer.listen(this.port, () => {
        logger.info(`🚀 Server running on port ${this.port} in ${process.env.NODE_ENV} mode`);
        logger.info(`📡 WebSocket server initialized`);
        logger.info(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);
      });

      // Graceful shutdown
      this.setupGracefulShutdown();
    } catch (error) {
      logger.error('Failed to start server:', error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Starting graceful shutdown...`);

      // Close HTTP server
      this.httpServer.close(() => {
        logger.info('HTTP server closed');
      });

      // Close Socket.IO
      this.io.close(() => {
        logger.info('Socket.IO closed');
      });

      // Close database connection
      try {
        await mongoose.connection.close();
        logger.info('Database connection closed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  }
}

// Start server
const server = new Server();
server.start();

export default server;
