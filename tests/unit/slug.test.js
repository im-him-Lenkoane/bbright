const { generateSlug } = require('../../server/utils/slug');

describe('generateSlug()', () => {
  it('converts to lowercase', () => {
    expect(generateSlug('Baby Onesie')).toContain('baby-onesie');
  });
  it('replaces spaces with hyphens', () => {
    expect(generateSlug('Soft Baby Blanket')).toContain('soft-baby-blanket');
  });
  it('removes special characters', () => {
    expect(generateSlug('Baby\'s First! Toy #1')).toMatch(/^[a-z0-9-]+$/);
  });
});
