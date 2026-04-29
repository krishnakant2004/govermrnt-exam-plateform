const cache = require('../utils/cache');

const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl}`;
    
    try {
      const cachedData = await cache.get(key);
      
      if (cachedData) {
        return res.json(cachedData);
      }

      // Store original json function
      const originalJson = res.json.bind(res);
      
      // Override json function
      res.json = (data) => {
        cache.set(key, data, duration).catch(console.error);
        return originalJson(data);
      };

      next();
    } catch (error) {
      console.error('Cache middleware error:', error);
      next();
    }
  };
};

module.exports = cacheMiddleware;