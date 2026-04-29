const redis = require('redis');

class CacheService {
  constructor() {
    if (process.env.REDIS_URL) {
      this.client = redis.createClient({
        url: process.env.REDIS_URL
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error:', err);
      });

      this.client.connect().then(() => {
        console.log('Redis connected successfully');
      });
    } else {
      console.log('Redis not configured, caching disabled');
      this.client = null;
    }
  }

  async get(key) {
    if (!this.client) return null;
    
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  async set(key, value, expirationInSeconds = 3600) {
    if (!this.client) return;
    
    try {
      await this.client.setEx(
        key,
        expirationInSeconds,
        JSON.stringify(value)
      );
    } catch (error) {
      console.error('Cache set error:', error);
    }
  }

  async delete(key) {
    if (!this.client) return;
    
    try {
      await this.client.del(key);
    } catch (error) {
      console.error('Cache delete error:', error);
    }
  }

  async clear() {
    if (!this.client) return;
    
    try {
      await this.client.flushAll();
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }
}

module.exports = new CacheService();