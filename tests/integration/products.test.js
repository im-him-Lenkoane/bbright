const request = require('supertest');
const app = require('../../server/app');

describe('Products API', () => {
  describe('GET /api/products', () => {
    it('should return paginated products', async () => {
      const res = await request(app).get('/api/products');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('pagination');
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should filter by status', async () => {
      const res = await request(app).get('/api/products?status=active');
      expect(res.statusCode).toBe(200);
    });

    it('should search by query', async () => {
      const res = await request(app).get('/api/products?search=baby');
      expect(res.statusCode).toBe(200);
    });

    it('should paginate correctly', async () => {
      const res = await request(app).get('/api/products?page=1&limit=5');
      expect(res.statusCode).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(5);
    });
  });

  describe('GET /api/products/featured', () => {
    it('should return featured sections', async () => {
      const res = await request(app).get('/api/products/featured');
      expect(res.statusCode).toBe(200);
    });
  });
});
