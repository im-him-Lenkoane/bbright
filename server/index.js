require('dotenv').config();

const http = require('http');
const app = require('./app');
const { initSocket } = require('./config/socket');
const { connectDB } = require('./config/db');
const { connectRedis } = require('./config/redis');
const { startJobs } = require('./jobs/queue');

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDB();
    await connectRedis();

    const server = http.createServer(app);
    initSocket(server);
    startJobs();

    server.listen(PORT, () => {
      console.log(`\n🚀 Brave & Bright Co. server running on port ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
      console.log(`📦 API: http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

start();
