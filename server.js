require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const RedisService = require('./services/redisService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Initialize Redis service
const redisService = new RedisService();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'client/build')));

// Store connected users
const connectedUsers = new Map();
let userCount = 0;

// Default room ID
const DEFAULT_ROOM = 'pacifichetchat';

// Socket.IO connection handling
io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.id}`);
    
    // Generate a unique username for new users
    const defaultUsername = `OceanUser${Math.floor(Math.random() * 1000)}`;
    let currentUsername = defaultUsername;
    let currentUserId = uuidv4();
    
    // Add user to connected users
    connectedUsers.set(socket.id, {
        id: currentUserId,
        username: currentUsername,
        joinTime: new Date(),
        isTyping: false
    });
    userCount++;
    
    // Save user to Redis
    await redisService.saveUser({
        id: currentUserId,
        username: currentUsername,
        joinTime: new Date().toISOString()
    });
    
    // Add user to room in Redis
    await redisService.addUserToRoom(DEFAULT_ROOM, currentUserId);
    
    // Broadcast updated user count
    io.emit('userCount', userCount);
    
    // Send welcome message
    const welcomeMessage = {
        id: uuidv4(),
        username: 'System',
        message: `Welcome to PacifiChetChat! You can change your name anytime.`,
        timestamp: new Date().toISOString(),
        isSystem: true
    };
    
    socket.emit('message', welcomeMessage);
    await redisService.saveMessage(DEFAULT_ROOM, welcomeMessage);
    
    // Broadcast user joined
    const joinMessage = {
        id: uuidv4(),
        username: 'System',
        message: `${currentUsername} joined the chat`,
        timestamp: new Date().toISOString(),
        isSystem: true
    };
    
    io.emit('message', joinMessage);
    await redisService.saveMessage(DEFAULT_ROOM, joinMessage);
    
    // Send recent message history
    try {
        const recentMessages = await redisService.getMessages(DEFAULT_ROOM, 20);
        socket.emit('messageHistory', recentMessages.reverse());
    } catch (error) {
        console.error('Error loading message history:', error);
    }
    
    // Handle incoming messages
    socket.on('message', async (data) => {
        // Validate message data
        if (!data.message || typeof data.message !== 'string') {
            return;
        }
        
        // Sanitize message (basic XSS protection)
        const sanitizedMessage = data.message.trim().substring(0, 500);
        
        if (sanitizedMessage) {
            const messageData = {
                id: uuidv4(),
                username: currentUsername,
                message: sanitizedMessage,
                timestamp: new Date().toISOString()
            };
            
            // Save message to Redis
            await redisService.saveMessage(DEFAULT_ROOM, messageData);
            await redisService.incrementMessageCount(DEFAULT_ROOM);
            
            // Broadcast message to all connected users
            io.emit('message', messageData);
            
            // Log message for debugging
            console.log(`[${new Date().toISOString()}] ${currentUsername}: ${sanitizedMessage}`);
        }
    });
    
    // Handle typing indicators
    socket.on('typing', async (data) => {
        if (connectedUsers.has(socket.id)) {
            connectedUsers.get(socket.id).isTyping = true;
            await redisService.setTypingStatus(DEFAULT_ROOM, currentUserId, true);
            
            socket.broadcast.emit('typing', {
                username: currentUsername
            });
        }
    });
    
    socket.on('stopTyping', async (data) => {
        if (connectedUsers.has(socket.id)) {
            connectedUsers.get(socket.id).isTyping = false;
            await redisService.setTypingStatus(DEFAULT_ROOM, currentUserId, false);
            
            socket.broadcast.emit('stopTyping', {
                username: currentUsername
            });
        }
    });
    
    // Handle username changes
    socket.on('usernameChange', async (data) => {
        const oldUsername = currentUsername;
        const newUsername = data.newUsername?.trim().substring(0, 20) || currentUsername;
        
        if (newUsername && newUsername !== oldUsername) {
            // Check if username is already taken
            const isUsernameTaken = Array.from(connectedUsers.values())
                .some(user => user.username === newUsername);
            
            if (isUsernameTaken) {
                const errorMessage = {
                    id: uuidv4(),
                    username: 'System',
                    message: `Username "${newUsername}" is already taken. Please choose another one.`,
                    timestamp: new Date().toISOString(),
                    isSystem: true
                };
                
                socket.emit('message', errorMessage);
                await redisService.saveMessage(DEFAULT_ROOM, errorMessage);
                return;
            }
            
            // Update username
            currentUsername = newUsername;
            if (connectedUsers.has(socket.id)) {
                connectedUsers.get(socket.id).username = newUsername;
            }
            
            // Update user in Redis
            await redisService.saveUser({
                id: currentUserId,
                username: newUsername,
                joinTime: new Date().toISOString()
            });
            
            // Broadcast username change
            const changeMessage = {
                id: uuidv4(),
                username: 'System',
                message: `${oldUsername} changed their name to ${newUsername}`,
                timestamp: new Date().toISOString(),
                isSystem: true
            };
            
            io.emit('message', changeMessage);
            await redisService.saveMessage(DEFAULT_ROOM, changeMessage);
            
            console.log(`User ${oldUsername} changed name to ${newUsername}`);
        }
    });
    
    // Handle disconnection
    socket.on('disconnect', async () => {
        console.log(`User disconnected: ${socket.id}`);
        
        // Remove user from connected users
        if (connectedUsers.has(socket.id)) {
            const user = connectedUsers.get(socket.id);
            connectedUsers.delete(socket.id);
            userCount--;
            
            // Remove user from room in Redis
            await redisService.removeUserFromRoom(DEFAULT_ROOM, user.id);
            
            // Broadcast user left
            const leaveMessage = {
                id: uuidv4(),
                username: 'System',
                message: `${user.username} left the chat`,
                timestamp: new Date().toISOString(),
                isSystem: true
            };
            
            io.emit('message', leaveMessage);
            await redisService.saveMessage(DEFAULT_ROOM, leaveMessage);
            
            // Broadcast updated user count
            io.emit('userCount', userCount);
            
            console.log(`User ${user.username} left the chat. Total users: ${userCount}`);
        }
    });
    
    // Handle errors
    socket.on('error', (error) => {
        console.error(`Socket error for ${socket.id}:`, error);
    });
});

// API Routes
app.get('/api/status', async (req, res) => {
    try {
        const redisHealth = await redisService.healthCheck();
        const roomStats = await redisService.getRoomStats(DEFAULT_ROOM);
        
        res.json({
            status: 'online',
            users: userCount,
            uptime: process.uptime(),
            timestamp: new Date().toISOString(),
            redis: redisHealth ? 'connected' : 'disconnected',
            stats: roomStats
        });
    } catch (error) {
        console.error('Error getting status:', error);
        res.status(500).json({ error: 'Failed to get status' });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const onlineUsers = await redisService.getOnlineUsers(DEFAULT_ROOM);
        const users = Array.from(connectedUsers.values()).map(user => ({
            username: user.username,
            joinTime: user.joinTime,
            isTyping: user.isTyping
        }));
        
        res.json({
            count: userCount,
            users: users,
            onlineUsers: onlineUsers
        });
    } catch (error) {
        console.error('Error getting users:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
});

app.get('/api/messages', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;
        const messages = await redisService.getMessages(DEFAULT_ROOM, limit, offset);
        
        res.json({
            messages: messages,
            count: messages.length,
            limit: limit,
            offset: offset
        });
    } catch (error) {
        console.error('Error getting messages:', error);
        res.status(500).json({ error: 'Failed to get messages' });
    }
});

app.get('/api/stats', async (req, res) => {
    try {
        const stats = await redisService.getRoomStats(DEFAULT_ROOM);
        res.json({
            roomId: DEFAULT_ROOM,
            stats: stats,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Error getting stats:', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        const redisHealth = await redisService.healthCheck();
        
        res.status(200).json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            memory: process.memoryUsage(),
            users: userCount,
            redis: redisHealth ? 'connected' : 'disconnected'
        });
    } catch (error) {
        console.error('Health check error:', error);
        res.status(500).json({
            status: 'unhealthy',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Serve the React app for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: 'The requested resource was not found on this server.',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'Internal Server Error',
        message: 'Something went wrong on the server.',
        timestamp: new Date().toISOString()
    });
});

// Graceful shutdown handling
process.on('SIGTERM', async () => {
    console.log('SIGTERM received, shutting down gracefully...');
    await redisService.close();
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

process.on('SIGINT', async () => {
    console.log('SIGINT received, shutting down gracefully...');
    await redisService.close();
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});

// Start server
const PORT = process.env.PORT || 3003;
server.listen(PORT, () => {
    console.log(`🌊 PacifiChetChat server is running on port ${PORT}`);
    console.log(`🚀 Open http://localhost:${PORT} in your browser`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`👥 API status: http://localhost:${PORT}/api/status`);
    console.log(`💾 Redis integration: ${process.env.UPSTASH_REDIS_REST_URL ? 'Enabled' : 'Disabled'}`);
});

// Log server stats periodically
setInterval(async () => {
    const memUsage = process.memoryUsage();
    const redisHealth = await redisService.healthCheck();
    console.log(`📊 Server Stats - Users: ${userCount}, Memory: ${Math.round(memUsage.heapUsed / 1024 / 1024)}MB, Redis: ${redisHealth ? '✅' : '❌'}`);
}, 60000); // Every minute

// Cleanup expired users periodically
setInterval(async () => {
    try {
        await redisService.cleanupExpiredUsers();
    } catch (error) {
        console.error('Error during cleanup:', error);
    }
}, 300000); // Every 5 minutes
