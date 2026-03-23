const redis = require("../redisClient");
const logger = require("../utils/logger");

const idempotencyMiddleware = async (req, res, next) => {
    const key = req.headers['idempotency-key'];

    // Only apply for state-changing methods
    if (!key || (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'DELETE')) {
        return next();
    }

    try {
        // Check if key exists in Redis
        const cachedResponse = await redis.get(`idempotency:${key}`);

        if (cachedResponse) {
            const { status, body } = JSON.parse(cachedResponse);
            logger.info(`[Idempotency] Redis Hit: ${key}`);
            return res.status(status).json(body);
        }

        const originalJson = res.json;

        res.json = function (body) {
            // Restore original method
            res.json = originalJson;

            const responseBody = body;
            const statusCode = res.statusCode;

            const result = originalJson.call(this, body);

            // Save to Redis with 24-hour TTL
            if (statusCode >= 200 && statusCode < 300) {
                const dataToCache = JSON.stringify({
                    status: statusCode,
                    body: responseBody || {}
                });

                redis.setex(`idempotency:${key}`, 86400, dataToCache)
                    .catch(err => logger.error(`[Idempotency] Redis Save Failed: ${key}`, err.message));
            }

            return result;
        };

        next();
    } catch (err) {
        logger.error("[Idempotency] Redis Error:", err);
        next();
    }
};

module.exports = idempotencyMiddleware;