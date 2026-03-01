const { haversine } = require('../../server/utils/haversine');

describe('haversine()', () => {
  it('returns 0 for identical coordinates', () => {
    expect(haversine(-26.2041, 28.0473, -26.2041, 28.0473)).toBe(0);
  });

  it('calculates distance between Johannesburg and Pretoria (~57km)', () => {
    const dist = haversine(-26.2041, 28.0473, -25.7479, 28.2293);
    expect(dist).toBeGreaterThan(50);
    expect(dist).toBeLessThan(65);
  });

  it('calculates distance between Cape Town and Johannesburg (~1270km)', () => {
    const dist = haversine(-33.9249, 18.4241, -26.2041, 28.0473);
    expect(dist).toBeGreaterThan(1200);
    expect(dist).toBeLessThan(1350);
  });
});
