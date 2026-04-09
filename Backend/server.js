require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const setupSockets = require('./sockets/socketHandler');
// Initialize App
const app = express();
const server = http.createServer(app);
// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for development, restrict in production
    methods: ['GET', 'POST']
  }
});
// Middleware
app.use(cors());
app.use(express.json());
// Connect to Database
connectDB();

// Setup Routes
app.use('/api/auth', authRoutes);
app.use('/api', chatRoutes); // /api/users, /api/messages

// Setup Socket.IO Logic
setupSockets(io);
// Basic Route
app.get('/', (req, res) => {
  res.send('Chat API is running');
});
// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
