/**
 * task.test.js
 *
 * Integration tests for /api/tasks routes using Jest + Supertest.
 * Uses mongodb-memory-server for an isolated in-memory database.
 */

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_tasks';
process.env.MONGO_URI = 'mongodb://localhost:27017/azentrix-test-tasks';

// Mock DB connection; actual connection handled via MongoMemoryServer below
jest.mock('../config/db', () => jest.fn().mockResolvedValue(undefined));

const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { app, server } = require('../server');

let mongoServer;

// ---- Helper: Register + login, return token ----------------------- //
const registerAndLogin = async (overrides = {}) => {
  const defaults = {
    name: 'Test User',
    email: `user_${Date.now()}_${Math.random().toString(36).slice(2)}@test.com`,
    password: 'password123',
    role: 'member',
  };
  const data = { ...defaults, ...overrides };

  await request(app).post('/api/auth/').send(data);
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: data.email, password: data.password });

  return { token: loginRes.body.token, user: loginRes.body.user, credentials: data };
};

// ---- Helper: Create a task via API -------------------------------- //
const createTaskViaAPI = async (token, taskData = {}) => {
  const defaults = { title: 'Default Task Title', priority: 'medium', status: 'todo' };
  const res = await request(app)
    .post('/api/tasks')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...defaults, ...taskData });
  return res;
};

// ------------------------------------------------------------------ //
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.disconnect();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
  server.close();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

// ------------------------------------------------------------------ //
describe('POST /api/tasks - Create task', () => {
  it('admin should create a task and receive 201', async () => {
    const { token } = await registerAndLogin({ role: 'admin', name: 'Admin User', email: 'admin@test.com' });

    const res = await createTaskViaAPI(token, {
      title: 'Admin Created Task',
      description: 'Admin desc',
      status: 'inprogress',
      priority: 'high',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.task.title).toBe('Admin Created Task');
    expect(res.body.task.status).toBe('inprogress');
    expect(res.body.task.priority).toBe('high');
    expect(res.body.task.createdBy).toBeDefined();
  });

  it('member should create a task and receive 201', async () => {
    const { token } = await registerAndLogin({ role: 'member', name: 'Member User', email: 'member@test.com' });

    const res = await createTaskViaAPI(token, { title: 'Member Task' });

    expect(res.statusCode).toBe(201);
    expect(res.body.task.title).toBe('Member Task');
  });

  it('should return 400 if title is missing', async () => {
    const { token } = await registerAndLogin({ email: 'notitle@test.com' });

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'No title here' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/title/i);
  });

  it('should return 401 if not authenticated', async () => {
    const res = await request(app).post('/api/tasks').send({ title: 'Anon Task' });
    expect(res.statusCode).toBe(401);
  });
});

// ------------------------------------------------------------------ //
describe('GET /api/tasks - List tasks', () => {
  it('should return a task list for authenticated user', async () => {
    const { token } = await registerAndLogin({ email: 'lister@test.com' });

    await createTaskViaAPI(token, { title: 'Task Alpha' });
    await createTaskViaAPI(token, { title: 'Task Beta' });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('tasks');
    expect(res.body.tasks.length).toBeGreaterThanOrEqual(2);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('page');
    expect(res.body).toHaveProperty('pages');
  });

  it('admin should see all tasks from all users', async () => {
    const { token: memberToken } = await registerAndLogin({ email: 'membertasks@test.com', role: 'member' });
    const { token: adminToken } = await registerAndLogin({ email: 'admintasks@test.com', role: 'admin' });

    await createTaskViaAPI(memberToken, { title: 'Member Private Task' });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.tasks.length).toBeGreaterThanOrEqual(1);
  });

  it('member should only see their own tasks', async () => {
    const { token: member1 } = await registerAndLogin({ email: 'member1scope@test.com', role: 'member' });
    const { token: member2 } = await registerAndLogin({ email: 'member2scope@test.com', role: 'member' });

    await createTaskViaAPI(member1, { title: 'Member1 Task' });
    await createTaskViaAPI(member2, { title: 'Member2 Task' });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${member1}`);

    expect(res.statusCode).toBe(200);
    // member1 should only see their own task
    res.body.tasks.forEach((task) => {
      const isCreator = task.createdBy?.email === 'member1scope@test.com';
      const isAssignee = task.assignee?.email === 'member1scope@test.com';
      expect(isCreator || isAssignee).toBe(true);
    });
  });

  it('should support pagination', async () => {
    const { token } = await registerAndLogin({ email: 'paginate@test.com' });

    for (let i = 0; i < 5; i++) {
      await createTaskViaAPI(token, { title: `Paginated Task ${i}` });
    }

    const res = await request(app)
      .get('/api/tasks?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.tasks.length).toBeLessThanOrEqual(2);
    expect(res.body.pages).toBeGreaterThanOrEqual(3);
  });

  it('should return 401 without token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.statusCode).toBe(401);
  });
});

// ------------------------------------------------------------------ //
describe('PUT /api/tasks/:id - Update task', () => {
  it('should allow creator (member) to update their own task', async () => {
    const { token } = await registerAndLogin({ email: 'creator@test.com', role: 'member' });
    const createRes = await createTaskViaAPI(token, { title: 'Editable Task' });
    const taskId = createRes.body.task._id;

    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Updated Task Title', status: 'done' });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.task.title).toBe('Updated Task Title');
    expect(updateRes.body.task.status).toBe('done');
  });

  it('should return 403 when member tries to edit another member task', async () => {
    const { token: ownerToken } = await registerAndLogin({ email: 'owner403@test.com', role: 'member' });
    const { token: otherToken } = await registerAndLogin({ email: 'other403@test.com', role: 'member' });

    const createRes = await createTaskViaAPI(ownerToken, { title: 'Owner Task' });
    const taskId = createRes.body.task._id;

    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${otherToken}`)
      .send({ title: 'Hacked Title' });

    expect(updateRes.statusCode).toBe(403);
    expect(updateRes.body.message).toMatch(/forbidden/i);
  });

  it('admin should be able to update any task', async () => {
    const { token: memberToken } = await registerAndLogin({ email: 'memberforupdate@test.com', role: 'member' });
    const { token: adminToken } = await registerAndLogin({ email: 'adminforupdate@test.com', role: 'admin' });

    const createRes = await createTaskViaAPI(memberToken, { title: 'Member Task for Admin Edit' });
    const taskId = createRes.body.task._id;

    const updateRes = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'done' });

    expect(updateRes.statusCode).toBe(200);
    expect(updateRes.body.task.status).toBe('done');
  });

  it('should return 404 for non-existent task id', async () => {
    const { token } = await registerAndLogin({ email: 'notfound@test.com', role: 'admin' });
    const fakeId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .put(`/api/tasks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Ghost Task' });

    expect(res.statusCode).toBe(404);
  });
});

// ------------------------------------------------------------------ //
describe('DELETE /api/tasks/:id - Delete task', () => {
  it('admin should be able to delete any task', async () => {
    const { token: memberToken } = await registerAndLogin({ email: 'memberfordel@test.com', role: 'member' });
    const { token: adminToken } = await registerAndLogin({ email: 'adminfordel@test.com', role: 'admin' });

    const createRes = await createTaskViaAPI(memberToken, { title: 'Task To Delete' });
    const taskId = createRes.body.task._id;

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(deleteRes.statusCode).toBe(200);
    expect(deleteRes.body.message).toMatch(/deleted/i);
  });

  it("member should be able to delete their own task", async () => {
    const { token } = await registerAndLogin({ email: 'memberowndelete@test.com', role: 'member' });
    const createRes = await createTaskViaAPI(token, { title: 'My Own Task' });
    const taskId = createRes.body.task._id;

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.statusCode).toBe(200);
  });

  it("member cannot delete someone else's task (403)", async () => {
    const { token: ownerToken } = await registerAndLogin({ email: 'taskowner@test.com', role: 'member' });
    const { token: otherToken } = await registerAndLogin({ email: 'naughtydelete@test.com', role: 'member' });

    const createRes = await createTaskViaAPI(ownerToken, { title: 'Protected Task' });
    const taskId = createRes.body.task._id;

    const deleteRes = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${otherToken}`);

    expect(deleteRes.statusCode).toBe(403);
    expect(deleteRes.body.message).toMatch(/forbidden/i);
  });

  it('should return 404 for non-existent task', async () => {
    const { token } = await registerAndLogin({ email: 'del404@test.com', role: 'admin' });
    const fakeId = new mongoose.Types.ObjectId().toString();

    const res = await request(app)
      .delete(`/api/tasks/${fakeId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(404);
  });

  it('should return 401 without token', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/api/tasks/${fakeId}`);
    expect(res.statusCode).toBe(401);
  });
});

// ------------------------------------------------------------------ //
describe('GET /api/tasks/logs - Activity logs', () => {
  it('should return logs array for authenticated user', async () => {
    const { token } = await registerAndLogin({ email: 'logsuser@test.com' });
    await createTaskViaAPI(token, { title: 'Logged Task' });

    const res = await request(app)
      .get('/api/tasks/logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('logs');
    expect(Array.isArray(res.body.logs)).toBe(true);
  });
});
