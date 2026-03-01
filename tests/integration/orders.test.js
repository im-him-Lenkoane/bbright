const request = require('supertest');
const app = require('../../server/app');

let customerToken, productId;

beforeAll(async () => {
  // Login as test customer
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'test@customer.com',
    password: 'Test@1234!'
  });
  customerToken = loginRes.body?.token;

  // Get a product to order
  const prodRes = await request(app).get('/api/products?status=active&limit=1');
  productId = prodRes.body?.data?.[0]?.id;
});

describe('Orders API', () => {
  describe('POST /api/orders', () => {
    it('should require authentication', async () => {
      const res = await request(app).post('/api/orders').send({});
      expect(res.statusCode).toBe(401);
    });

    it('should validate order payload', async () => {
      if (!customerToken) return;
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ items: [] });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/orders', () => {
    it('should return customer orders', async () => {
      if (!customerToken) return;
      const res = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${customerToken}`);
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });
});
