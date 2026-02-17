const prisma = require("../prismaClient");

const idempotencyMiddleware = async (req, res, next) => {
    const key = req.headers['idempotency-key'];
 
    /*
    Only apply for state-changing methods
    */
    if (!key || (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'DELETE')) {
        return next();
    }

    try {
        /*
        Check if key exists
        */
        const existing = await prisma.idempotencyKey.findUnique({
            where: { key }
        });

        if (existing) {
            console.log(`[Idempotency] Hit: ${key}`);
            return res.status(existing.status).json(existing.body);
        }

        /*
        Capture the original send/json methods
        */
        const originalJson = res.json;

        /*
        Override json method to capture the body
        */
        res.json = function (body) {
            /*
            Restore original method to avoid infinite loop if we call it again
            */
            res.json = originalJson;

            /*
            Store response data
            */
            const responseBody = body;
            const statusCode = res.statusCode;

            /*
            Send response to client first
            */
            const result = originalJson.call(this, body);

            /*
            Save to DB asynchronously (fire and forget)
            Only save if successful (2xx) to allow retrying failures
            */
            if (statusCode >= 200 && statusCode < 300) {
                prisma.idempotencyKey.create({
                    data: {
                        key,
                        userId: req.user?.id, 
                        path: req.originalUrl,
                        method: req.method,
                        status: statusCode,
                        body: responseBody || {}
                    }
                }).catch(err => {
                    console.error(`[Idempotency] Failed to save key ${key}:`, err.message);
                });
            }

            return result;
        };

        next();
    } catch (err) {
        console.error("[Idempotency] Error:", err);
        next();
    }
};

module.exports = idempotencyMiddleware;