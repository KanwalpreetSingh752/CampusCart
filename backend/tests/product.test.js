const request = require('supertest');
const app = require('../server');
const prisma = require('../prismaClient');

jest.mock('../prismaClient', () => ({
    product: {
        findMany: jest.fn(),
        count: jest.fn(),
    },
}));

describe('Product Endpoints', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('GET /api/products', () => {
        it('should return a list of products', async () => {
            const mockProducts = [
                { id: 1, title: 'Product 1', price: 100, seller: { name: 'Seller 1' } },
                { id: 2, title: 'Product 2', price: 200, seller: { name: 'Seller 2' } },
            ];

            prisma.product.findMany.mockResolvedValue(mockProducts);
            prisma.product.count.mockResolvedValue(2);

            const res = await request(app).get('/api/products');

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('data');
            expect(res.body.data).toHaveLength(2);
            expect(res.body).toHaveProperty('total', 2);
            expect(prisma.product.findMany).toHaveBeenCalled();
        });

        it('should handle errors gracefully', async () => {
            prisma.product.findMany.mockRejectedValue(new Error('Database error'));
            /*
            count might be called or not depending on Promise.all execution order/optimization, 
            but usually Promise.all rejects if one rejects.
            */
            prisma.product.count.mockResolvedValue(0);

            const res = await request(app).get('/api/products');

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('error', 'Database error');
        });
    });
});
