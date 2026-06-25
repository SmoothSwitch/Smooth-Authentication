const request = require('supertest');
const app = require('../index');

describe('Auth Service', () => {

  describe('POST /v1/auth/register', () => {

    test('registers a new user successfully', async () => {
      const response = await request(app)
        .post('/v1/auth/register')
        .send({
          email: `test${Date.now()}@example.com`,
          phone: `+234801${Date.now().toString().slice(-7)}`,
          password: 'SecurePass123'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('user_id');
      expect(response.body).toHaveProperty('totp_setup_url');
    });

    test('rejects missing fields', async () => {
      const response = await request(app)
        .post('/v1/auth/register')
        .send({ email: 'incomplete@test.com' });

      expect(response.status).toBe(400);
    });

    test('rejects short password', async () => {
      const response = await request(app)
        .post('/v1/auth/register')
        .send({
          email: 'short@test.com',
          phone: '+2348099999999',
          password: '123'
        });

      expect(response.status).toBe(400);
    });

    test('rejects duplicate email', async () => {
      const email = `dup${Date.now()}@test.com`;

      await request(app).post('/v1/auth/register').send({
        email,
        phone: `+234801${Date.now().toString().slice(-7)}`,
        password: 'SecurePass123'
      });

      const response = await request(app).post('/v1/auth/register').send({
        email,
        phone: '+2348055555555',
        password: 'SecurePass123'
      });

      expect(response.status).toBe(409);
    });
  });

  describe('POST /v1/auth/login', () => {

    test('rejects wrong password', async () => {
      const response = await request(app)
        .post('/v1/auth/login')
        .send({
          email: 'nobody@test.com',
          password: 'WrongPassword'
        });

      expect(response.status).toBe(401);
    });

    test('rejects missing fields', async () => {
      const response = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'test@test.com' });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /health', () => {

    test('returns ok status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
    });
  });
});
