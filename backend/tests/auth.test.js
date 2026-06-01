/**
 * auth.test.js
 *
 * Integration tests for /api/auth routes using Jest + Supertest.
 * Uses an in-memory MongoDB via jest.mock to avoid needing a real DB.
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_auth';
process.env.MONGO_URI = 'mongodb://localhost:27017/azentrix-test-auth';

// ---- Mock mongoose connection so tests don't need a real MongoDB ---- //
jest.mock('../config/db', () => jest.fn().mockResolvedValue(undefined));

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server'); // optional fallback
const { app, server } = require('../server');

let mongoServer;

beforeAll(async () => {
  // Start an in-memory MongoDB instance
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  // Override MONGO_URI and re-connect
  await mongoose.disconnect();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  server.close();
});

afterEach(async () => {
  // Clean up collections between tests
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ------------------------------------------------------------------ //
describe('POST /api/auth/ - Register', () => {
  const validUser = {
    name: 'Alice Admin',
    email: 'alice@example.com',
    password: 'secret123',
  };

  it('should register a new user and return 201 with a token', async () => {
    const res = await request(app).post('/api/auth/').send(validUser);

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({
      name: 'Alice Admin',
      email: 'alice@example.com',
      role: 'member',
    });
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should return 400 if name is missing', async () => {
    const res = await request(app)
      .post('/api/auth/')
      .send({ email: 'bob@example.com', password: 'secret123' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('errors');
  });

  it('should return 400 if email is invalid', async () => {
    const res = await request(app)
      .post('/api/auth/')
      .send({ name: 'Bob', email: 'not-an-email', password: 'secret123' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 400 if password is shorter than 6 chars', async () => {
    const res = await request(app)
      .post('/api/auth/')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'abc' });

    expect(res.statusCode).toBe(400);
  });

  it('should return 400 for duplicate email registration', async () => {
    // First registration
    await request(app).post('/api/auth/').send(validUser);

    // Second registration with same email
    const res = await request(app)
      .post('/api/auth/')
      .send({ name: 'Another Alice', email: validUser.email, password: 'anotherpass' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/already exists/i);
  });
});

// ------------------------------------------------------------------ //
describe('POST /api/auth/login - Login', () => {
  beforeEach(async () => {
    // Seed a user
    await request(app)
      .post('/api/auth/')
      .send({ name: 'Charlie', email: 'charlie@example.com', password: 'mypassword' });
  });

  it('should login with correct credentials and return a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'charlie@example.com', password: 'mypassword' });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('charlie@example.com');
  });

  it('should return 401 for wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'charlie@example.com', password: 'wrongpassword' });

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/invalid credentials/i);
  });

  it('should return 401 for non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'mypassword' });

    expect(res.statusCode).toBe(401);
  });

  it('should return 400 if email or password is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'charlie@example.com' });

    expect(res.statusCode).toBe(400);
  });
});

// ------------------------------------------------------------------ //
describe('GET /api/auth/me - Get current user', () => {
  let token;

  beforeEach(async () => {
    const res = await request(app)
      .post('/api/auth/')
      .send({ name: 'Diana', email: 'diana@example.com', password: 'mypassword' });
    token = res.body.token;
  });

  it('should return current user profile with a valid token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe('diana@example.com');
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('should return 401 if no token is provided', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.statusCode).toBe(401);
    expect(res.body.message).toMatch(/no token/i);
  });

  it('should return 401 if token is invalid', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalidtoken123');

    expect(res.statusCode).toBe(401);
  });
});
