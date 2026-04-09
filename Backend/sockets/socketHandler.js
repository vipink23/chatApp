const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const setupSockets = (io) => {
  // Authentication middleware for sockets
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });
  // Map to store online users: userId => socketId
  const onlineUsers = new Map();
  io.on('connection', async (socket) => {
    const userId = socket.user._id.toString();
    console.log(`User connected: ${socket.user.name} (${userId})`);
    // Add to online users map
    onlineUsers.set(userId, socket.id);
    // Update user status in DB
    await User.findByIdAndUpdate(userId, { isOnline: true });
    // Broadcast updated online users list
    io.emit('user-online', Array.from(onlineUsers.keys()));
    // Handle sending a message
    socket.on('send-message', async (data) => {
      try {
        const { receiverId, message } = data;
        // Save to DB
        const newMessage = await Message.create({
          sender: userId,
          receiver: receiverId,
          message: message
        });
        // Send to receiver if online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive-message', newMessage);
        }
        // Acknowledge back to sender
        socket.emit('message-sent', newMessage);
      } catch (error) {
        console.error('Error saving message:', error);
      }
    });
    // Typing indication
    socket.on('typing', (receiverId) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing', userId);
      }
    });
    socket.on('stop-typing', (receiverId) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('stop-typing', userId);
      }
    });
    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.name}`);
      onlineUsers.delete(userId);
      // Update DB
      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Broadcast updated online users list
      io.emit('user-offline', userId);
    });
  });
};

module.exports = setupSockets;
