const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || '*', credentials: true }
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        socket.user = jwt.verify(token, process.env.JWT_SECRET);
      } catch (_) {}
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user.id}`);
      if (socket.user.role !== 'customer') {
        socket.join(`admin`);
      }
    }

    socket.on('track:order', (orderId) => socket.join(`order:${orderId}`));
    socket.on('disconnect', () => {});
  });

  console.log('✅ Socket.io initialised');
  return io;
}

function getIO() { return io; }

module.exports = { initSocket, getIO };
