const { z } = require('zod');

/**
 * Reusable middleware for validating request data using Zod schemas.
 * @param {z.ZodObject} schema - The Zod schema to validate against.
 * @param {string} source - Where to look for data (body, query, params). Defaults to 'body'.
 */
const validate = (schema, source = 'body') => (req, res, next) => {
    try {
        schema.parse(req[source]);
        next();
    } catch (error) {
        if (error instanceof z.ZodError) {
            const errorMessages = error.errors.map((err) => ({
                field: err.path.join('.'),
                message: err.message,
            }));
            return res.status(400).json({
                error: 'Validation failed',
                details: errorMessages,
            });
        }
        res.status(500).json({ error: 'Internal Server Error during validation' });
    }
};

module.exports = validate;