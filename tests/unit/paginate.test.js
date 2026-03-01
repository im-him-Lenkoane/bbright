const { getPagination, getPagingData } = require('../../server/utils/paginate');

describe('getPagination()', () => {
  it('returns default limit 20 for page 1', () => {
    const { limit, offset } = getPagination(1, 20);
    expect(limit).toBe(20);
    expect(offset).toBe(0);
  });
  it('calculates correct offset for page 3', () => {
    const { limit, offset } = getPagination(3, 10);
    expect(offset).toBe(20);
  });
  it('caps limit at 100', () => {
    const { limit } = getPagination(1, 999);
    expect(limit).toBeLessThanOrEqual(100);
  });
});

describe('getPagingData()', () => {
  it('calculates total pages correctly', () => {
    const result = getPagingData({ count: 100, rows: [] }, 1, 10);
    expect(result.pagination.totalPages).toBe(10);
  });
  it('sets hasNext correctly', () => {
    const result = getPagingData({ count: 25, rows: [] }, 2, 10);
    expect(result.pagination.hasNext).toBe(true);
  });
  it('sets hasPrev correctly', () => {
    const result = getPagingData({ count: 25, rows: [] }, 1, 10);
    expect(result.pagination.hasPrev).toBe(false);
  });
});
