// server/middleware/cache.js
const NodeCache = require('node-cache');

// Create cache instance with 5 minutes default TTL
const cache = new NodeCache({ stdTTL: 300 });

/**
 * Middleware to cache API responses
 * @param {Number} duration - Cache duration in seconds
 * @returns {Function} - Express middleware
 */
const cacheMiddleware = (duration = 300) => {
  return (req, res, next) => {
    // Skip caching for non-GET requests or authenticated routes
    if (req.method !== 'GET' || req.headers.authorization) {
      return next();
    }
    
    // Generate cache key from URL and query parameters
    const key = `__express__${req.originalUrl || req.url}`;
    
    // Check if we have a cache hit
    const cachedResponse = cache.get(key);
    
    if (cachedResponse) {
      // Send cached response
      return res.json(cachedResponse);
    }
    
    // Store original send function
    const originalSend = res.json;
    
    // Override send function to cache response
    res.json = function(body) {
      // Only cache successful responses
      if (res.statusCode === 200) {
        cache.set(key, body, duration);
      }
      
      // Call original send function
      originalSend.call(this, body);
    };
    
    next();
  };
};

/**
 * Clear cache for specific key or pattern
 * @param {String} keyPattern - Key or pattern to clear
 */
const clearCache = (keyPattern) => {
  if (!keyPattern) {
    // Clear all cache
    cache.flushAll();
    return;
  }
  
  // Get all keys
  const keys = cache.keys();
  
  // Filter keys matching pattern
  const matchingKeys = keys.filter(key => 
    key.includes(keyPattern)
  );
  
  // Delete matching keys
  if (matchingKeys.length > 0) {
    cache.del(matchingKeys);
  }
};

module.exports = {
  cache,
  cacheMiddleware,
  clearCache
};