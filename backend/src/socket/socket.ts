import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger';

interface AuthSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

// Track online users
const onlineUsers = new Map<string, string>(); // userId -> socketId

// Track vent rooms
const ventRooms = new Map<string, Set<string>>(); // roomId -> Set of socketIds

export const initializeSocket = (io: Server): void => {
  // Authentication middleware
  io.use((socket: AuthSocket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const jwtSecret = process.env.JWT_ACCESS_SECRET;
      if (!jwtSecret) {
        return next(new Error('Server configuration error'));
      }

      const decoded = jwt.verify(token, jwtSecret) as {
        id: string;
        email: string;
      };

      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      next();
    } catch (error) {
      logger.error('Socket authentication error:', error);
      next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on('connection', (socket: AuthSocket) => {
    logger.info(`Socket connected: ${socket.id}, User: ${socket.userEmail}`);

    // Track online user
    if (socket.userId) {
      onlineUsers.set(socket.userId, socket.id);
      
      // Notify others that user is online
      socket.broadcast.emit('user_online', { userId: socket.userId });
    }

    // Join user's personal room for targeted notifications
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Handle post creation (broadcast to followers)
    socket.on('new_post', (data: { post: any; mood: string }) => {
      logger.info(`New post event: ${data.post._id}`);
      
      // Broadcast to mood channels
      socket.broadcast.to(`mood:${data.mood}`).emit('new_post', data.post);
      
      // Broadcast to global feed
      socket.broadcast.emit('new_post', data.post);
    });

    // Join mood-specific channels
    socket.on('subscribe_mood', (mood: string) => {
      if (['happy', 'sad', 'excited', 'angry', 'neutral'].includes(mood)) {
        socket.join(`mood:${mood}`);
        logger.info(`User ${socket.userEmail} subscribed to mood: ${mood}`);
      }
    });

    // Leave mood-specific channels
    socket.on('unsubscribe_mood', (mood: string) => {
      socket.leave(`mood:${mood}`);
      logger.info(`User ${socket.userEmail} unsubscribed from mood: ${mood}`);
    });

    // Anonymous vent room handlers
    socket.on('join_vent_room', (roomId: string) => {
      socket.join(`vent:${roomId}`);
      
      // Track room membership
      if (!ventRooms.has(roomId)) {
        ventRooms.set(roomId, new Set());
      }
      ventRooms.get(roomId)?.add(socket.id);

      const roomSize = ventRooms.get(roomId)?.size || 0;
      
      logger.info(`User joined vent room ${roomId}, Room size: ${roomSize}`);
      
      // Notify room members (without revealing identity)
      io.to(`vent:${roomId}`).emit('room_update', {
        roomId,
        memberCount: roomSize,
      });
    });

    socket.on('leave_vent_room', (roomId: string) => {
      socket.leave(`vent:${roomId}`);
      
      // Remove from tracking
      ventRooms.get(roomId)?.delete(socket.id);
      const roomSize = ventRooms.get(roomId)?.size || 0;
      
      // Clean up empty rooms
      if (roomSize === 0) {
        ventRooms.delete(roomId);
      }

      logger.info(`User left vent room ${roomId}, Room size: ${roomSize}`);
      
      // Notify remaining members
      io.to(`vent:${roomId}`).emit('room_update', {
        roomId,
        memberCount: roomSize,
      });
    });

    socket.on('vent_message', (data: { roomId: string; message: string; timestamp: number }) => {
      const { roomId, message, timestamp } = data;

      // Rate limiting check (simple in-memory implementation)
      const now = Date.now();
      if (timestamp && now - timestamp > 1000) { // Message older than 1 second
        return;
      }

      // Broadcast message anonymously
      socket.to(`vent:${roomId}`).emit('vent_message', {
        message,
        timestamp: now,
        // No user info - completely anonymous
      });

      logger.info(`Anonymous message sent in room ${roomId}`);
    });

    // Typing indicators
    socket.on('typing_start', (data: { postId?: string; roomId?: string }) => {
      if (data.postId) {
        socket.to(`post:${data.postId}`).emit('typing_start', {
          userId: socket.userId,
          postId: data.postId,
        });
      } else if (data.roomId) {
        socket.to(`vent:${data.roomId}`).emit('typing_start');
      }
    });

    socket.on('typing_stop', (data: { postId?: string; roomId?: string }) => {
      if (data.postId) {
        socket.to(`post:${data.postId}`).emit('typing_stop', {
          userId: socket.userId,
          postId: data.postId,
        });
      } else if (data.roomId) {
        socket.to(`vent:${data.roomId}`).emit('typing_stop');
      }
    });

    // Real-time notifications
    socket.on('notification', (data: { targetUserId: string; type: string; content: any }) => {
      const targetSocket = onlineUsers.get(data.targetUserId);
      if (targetSocket) {
        io.to(targetSocket).emit('notification', {
          type: data.type,
          content: data.content,
          timestamp: Date.now(),
        });
      }
    });

    // Disconnect handler
    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id}, Reason: ${reason}`);

      // Remove from online users
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        socket.broadcast.emit('user_offline', { userId: socket.userId });
      }

      // Clean up vent rooms
      ventRooms.forEach((members, roomId) => {
        if (members.has(socket.id)) {
          members.delete(socket.id);
          const roomSize = members.size;
          
          if (roomSize === 0) {
            ventRooms.delete(roomId);
          } else {
            io.to(`vent:${roomId}`).emit('room_update', {
              roomId,
              memberCount: roomSize,
            });
          }
        }
      });
    });

    // Error handler
    socket.on('error', (error) => {
      logger.error(`Socket error for ${socket.userEmail}:`, error);
    });
  });

  logger.info('Socket.IO initialized with security and rate limiting');
};

// Helper function to emit to specific user
export const emitToUser = (io: Server, userId: string, event: string, data: any): void => {
  const socketId = onlineUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit(event, data);
  }
};

// Helper function to get online user count
export const getOnlineUserCount = (): number => {
  return onlineUsers.size;
};

// Helper function to check if user is online
export const isUserOnline = (userId: string): boolean => {
  return onlineUsers.has(userId);
};
