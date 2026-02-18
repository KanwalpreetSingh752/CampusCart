const request = require('supertest');
const app = require('../server');
const prisma = require('../prismaClient');
const bcrypt = require('bcryptjs');

jest.mock('../prismaClient', () => ({
    user: {
        findUnique: jest.fn(),
        create: jest.fn(),
    },
}));

describe('Auth Endpoints', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const newUser = {
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123',
            };

            // Mock findUnique (user does not exist)
            prisma.user.findUnique.mockResolvedValue(null);
            // Mock create (return created user)
            prisma.user.create.mockResolvedValue({
                id: 1,
                ...newUser,
                password: 'hashed_password', // simulate hash
                role: 'BUYER',
            });

            const res = await request(app)
                .post('/api/auth/register')
                .send(newUser);

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('token');
            expect(res.body.user).toHaveProperty('email', newUser.email);
            expect(prisma.user.create).toHaveBeenCalled();
        });

        it('should return 400 if user already exists', async () => {
            const existingUser = {
                name: 'Existing User',
                email: 'exist@example.com',
                password: 'password123',
            };

            prisma.user.findUnique.mockResolvedValue({ id: 1, ...existingUser });

            const res = await request(app)
                .post('/api/auth/register')
                .send(existingUser);

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('message', 'User already exists');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login with valid credentials', async () => {
            const credentials = {
                email: 'valid@example.com',
                password: 'password123',
            };

            const userInDb = {
                id: 1,
                email: credentials.email,
                /*
                Real hash for ensuring bcrypt.compare works if not mocked, 
                but here we rely on service implementation.
                */
                password: await bcrypt.hash(credentials.password, 10), 
                /*
                Actually, since we are not mocking bcrypt in the test file (only in service if we wanted), 
                the service uses real bcrypt. So we need a real hash.
                */
                role: 'BUYER',
            };

            prisma.user.findUnique.mockResolvedValue(userInDb);

            const res = await request(app)
                .post('/api/auth/login')
                .send(credentials);

            expect(res.statusCode).toEqual(200);
            expect(res.body).toHaveProperty('token');
        });
    });
});