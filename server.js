const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Store connected users and their data
const users = new Map();
let userCounter = 0;

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Assign a unique user ID
  const userId = `user-${++userCounter}`;
  users.set(socket.id, {
    id: userId,
    socketId: socket.id,
    color: `hsl(${Math.random() * 360}, 70%, 50%)` // Random color for each user
  });

  // Send welcome message with user info
  socket.emit('welcome', {
    userId: userId,
    color: users.get(socket.id).color,
    totalUsers: users.size
  });

  // Broadcast new user to all other clients
  socket.broadcast.emit('userJoined', {
    userId: userId,
    totalUsers: users.size
  });

  // Handle mouse movement
  socket.on('mouseMove', (data) => {
    const userData = users.get(socket.id);
    if (userData) {
      socket.broadcast.emit('mouseMove', {
        userId: userData.id,
        color: userData.color,
        x: data.x,
        y: data.y
      });
    }
  });

  // Handle click events
  socket.on('click', (data) => {
    const userData = users.get(socket.id);
    if (userData) {
      io.emit('click', {
        userId: userData.id,
        color: userData.color,
        x: data.x,
        y: data.y
      });
    }
  });

  // Handle custom messages
  socket.on('message', (data) => {
    const userData = users.get(socket.id);
    if (userData) {
      io.emit('message', {
        userId: userData.id,
        color: userData.color,
        message: data.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const userData = users.get(socket.id);
    if (userData) {
      console.log('User disconnected:', userData.id);
      users.delete(socket.id);
      socket.broadcast.emit('userLeft', {
        userId: userData.id,
        totalUsers: users.size
      });
    }
  });
});

// Health check endpoint for Render
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', users: users.size });
});

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});

