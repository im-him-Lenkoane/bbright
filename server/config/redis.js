const Redis = require('ioredis');

let redis;

async function connectRedis() {
  try {
    const client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      retryStrategy: (times) => Math.min(times * 100, 3000),
      maxRetriesPerRequest: 3
    });

    // Wait briefly for a successful connection; if it doesn't connect quickly,
    // close the client and leave `redis` undefined so job queues stay disabled.
    await new Promise((resolve) => {
      const timeout = setTimeout(() => {
        client.disconnect();
        console.warn('⚠️  Redis connection timed out — job queues disabled');
        resolve();
      }, 2000);

      client.once('ready', () => {
        clearTimeout(timeout);
        redis = client;
        redis.on('error', (err) => console.error('Redis error:', err.message));
        console.log('✅ Redis connected');
        resolve();
      });

      client.once('error', (err) => {
        clearTimeout(timeout);
        try { client.disconnect(); } catch (e) {}
        console.warn('⚠️  Redis unavailable — job queues disabled:', err.message);
        resolve();
      });
    });
  } catch (err) {
    console.warn('⚠️  Redis unavailable — job queues disabled:', err.message);
  }
}

function getRedis() { return redis; }

module.exports = { connectRedis, getRedis };
