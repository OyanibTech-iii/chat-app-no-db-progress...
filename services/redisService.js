const Redis = require('ioredis');

class RedisService {
  constructor() {
    // Parse Upstash Redis connection string
    const redisUrl = process.env.UPSTASH_REDIS_REST_URL || 'redis://localhost:6379';
    
    // Initialize Redis client with Upstash connection
    this.redis = new Redis(redisUrl, {
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      tls: {
        rejectUnauthorized: false
      }
    });

    this.redis.on('connect', () => {
      console.log('✅ Connected to Upstash Redis');
    });

    this.redis.on('error', (err) => {
      console.error('❌ Redis connection error:', err);
    });

    // Key prefixes for organization
    this.KEYS = {
      MESSAGES: 'chat:messages',
      USERS: 'chat:users',
      SESSIONS: 'chat:sessions',
      ROOMS: 'chat:rooms',
      TYPING: 'chat:typing',
      STATS: 'chat:stats',
    };
  }

  // Message Operations
  async saveMessage(roomId, message) {
    try {
      const messageKey = `${this.KEYS.MESSAGES}:${roomId}`;
      const messageData = {
        id: message.id,
        username: message.username,
        message: message.message,
        timestamp: message.timestamp,
        isSystem: message.isSystem || false,
      };

      // Store message in sorted set with timestamp as score
      await this.redis.zadd(messageKey, Date.now(), JSON.stringify(messageData));
      
      // Keep only last 1000 messages per room
      await this.redis.zremrangebyrank(messageKey, 0, -1001);
      
      return messageData;
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  async getMessages(roomId, limit = 50, offset = 0) {
    try {
      const messageKey = `${this.KEYS.MESSAGES}:${roomId}`;
      const messages = await this.redis.zrevrange(messageKey, offset, offset + limit - 1);
      return messages.map(msg => JSON.parse(msg));
    } catch (error) {
      console.error('Error getting messages:', error);
      return [];
    }
  }

  // User Operations
  async saveUser(user) {
    try {
      const userKey = `${this.KEYS.USERS}:${user.id}`;
      const userData = {
        id: user.id,
        username: user.username,
        joinTime: user.joinTime,
        lastSeen: new Date().toISOString(),
      };

      await this.redis.hset(userKey, userData);
      await this.redis.expire(userKey, 86400); // Expire after 24 hours
      
      return userData;
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  }

  async getUser(userId) {
    try {
      const userKey = `${this.KEYS.USERS}:${userId}`;
      const userData = await this.redis.hgetall(userKey);
      return Object.keys(userData).length > 0 ? userData : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  async updateUserLastSeen(userId) {
    try {
      const userKey = `${this.KEYS.USERS}:${userId}`;
      await this.redis.hset(userKey, 'lastSeen', new Date().toISOString());
    } catch (error) {
      console.error('Error updating user last seen:', error);
    }
  }

  async getOnlineUsers(roomId) {
    try {
      const roomKey = `${this.KEYS.ROOMS}:${roomId}`;
      const userIds = await this.redis.smembers(roomKey);
      const users = [];

      for (const userId of userIds) {
        const user = await this.getUser(userId);
        if (user) {
          users.push(user);
        }
      }

      return users;
    } catch (error) {
      console.error('Error getting online users:', error);
      return [];
    }
  }

  // Room Operations
  async addUserToRoom(roomId, userId) {
    try {
      const roomKey = `${this.KEYS.ROOMS}:${roomId}`;
      await this.redis.sadd(roomKey, userId);
      await this.redis.expire(roomKey, 86400); // Expire after 24 hours
    } catch (error) {
      console.error('Error adding user to room:', error);
    }
  }

  async removeUserFromRoom(roomId, userId) {
    try {
      const roomKey = `${this.KEYS.ROOMS}:${roomId}`;
      await this.redis.srem(roomKey, userId);
    } catch (error) {
      console.error('Error removing user from room:', error);
    }
  }

  async getRoomUserCount(roomId) {
    try {
      const roomKey = `${this.KEYS.ROOMS}:${roomId}`;
      return await this.redis.scard(roomKey);
    } catch (error) {
      console.error('Error getting room user count:', error);
      return 0;
    }
  }

  // Typing Indicators
  async setTypingStatus(roomId, userId, isTyping) {
    try {
      const typingKey = `${this.KEYS.TYPING}:${roomId}`;
      if (isTyping) {
        await this.redis.sadd(typingKey, userId);
        await this.redis.expire(typingKey, 10); // Expire after 10 seconds
      } else {
        await this.redis.srem(typingKey, userId);
      }
    } catch (error) {
      console.error('Error setting typing status:', error);
    }
  }

  async getTypingUsers(roomId) {
    try {
      const typingKey = `${this.KEYS.TYPING}:${roomId}`;
      const userIds = await this.redis.smembers(typingKey);
      const users = [];

      for (const userId of userIds) {
        const user = await this.getUser(userId);
        if (user) {
          users.push(user);
        }
      }

      return users;
    } catch (error) {
      console.error('Error getting typing users:', error);
      return [];
    }
  }

  // Statistics
  async incrementMessageCount(roomId) {
    try {
      const statsKey = `${this.KEYS.STATS}:${roomId}`;
      await this.redis.hincrby(statsKey, 'messageCount', 1);
      await this.redis.expire(statsKey, 86400 * 30); // Expire after 30 days
    } catch (error) {
      console.error('Error incrementing message count:', error);
    }
  }

  async getRoomStats(roomId) {
    try {
      const statsKey = `${this.KEYS.STATS}:${roomId}`;
      const stats = await this.redis.hgetall(statsKey);
      return {
        messageCount: parseInt(stats.messageCount) || 0,
        userCount: await this.getRoomUserCount(roomId),
      };
    } catch (error) {
      console.error('Error getting room stats:', error);
      return { messageCount: 0, userCount: 0 };
    }
  }

  // Cleanup Operations
  async cleanupExpiredUsers() {
    try {
      // This would be called periodically to clean up inactive users
      const userKeys = await this.redis.keys(`${this.KEYS.USERS}:*`);
      const now = Date.now();
      
      for (const userKey of userKeys) {
        const user = await this.redis.hgetall(userKey);
        if (user.lastSeen) {
          const lastSeen = new Date(user.lastSeen).getTime();
          if (now - lastSeen > 300000) { // 5 minutes
            await this.redis.del(userKey);
          }
        }
      }
    } catch (error) {
      console.error('Error cleaning up expired users:', error);
    }
  }

  // Health Check
  async healthCheck() {
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      console.error('Redis health check failed:', error);
      return false;
    }
  }

  // Close connection
  async close() {
    try {
      await this.redis.quit();
      console.log('Redis connection closed');
    } catch (error) {
      console.error('Error closing Redis connection:', error);
    }
  }
}

module.exports = RedisService;
