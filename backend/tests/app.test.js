const request = require('supertest');
const app = require('../server');

describe('API Health Check', () => {
    it('should return 200 OK and welcome message on GET /', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toEqual(200);
        expect(res.text).toContain('backend:)');
    });
});