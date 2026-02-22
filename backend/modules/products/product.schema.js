const { z } = require('zod');

const productSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters long").max(100),
    price: z.preprocess((val) => parseFloat(val), z.number().positive("Price must be a positive number")),
    categories: z.array(z.enum(['ELECTRONICS', 'BOOKS', 'FASHION', 'ACADEMICS', 'OTHER'])).optional().default(['OTHER']),
    imageUrl: z.string().url("Invalid image URL").optional(),
    publicId: z.string().optional(),
});

const updateProductSchema = productSchema.partial();

module.exports = {
    productSchema,
    updateProductSchema,
};