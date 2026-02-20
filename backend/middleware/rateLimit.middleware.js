const { rateLimit } = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const redis = require('../redisClient');

/**
 * Generic rate limiter for all API requests.
 * Limits to 100 requests per 15 minutes per IP.
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix: 'rl:api:'
    }),
    message: {
        error: "Too many requests from this IP, please try again after 15 minutes"
    }
});

/**
 * Strict rate limiter for authentication routes (login/register).
 * Limits to 5 requests per 15 minutes per IP.
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix: 'rl:auth:'
    }),
    message: {
        error: "Too many authentication attempts, please try again after 15 minutes"
    }
});

/**
 * Moderate rate limiter for order placement.
 * Limits to 20 requests per 15 minutes per IP.
 */
const orderLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    store: new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix: 'rl:order:'
    }),
    message: {
        error: "Order placement frequency too high, please try again later"
    }
});

module.exports = {
    apiLimiter,
    authLimiter,
    orderLimiter
};