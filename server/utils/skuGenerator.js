function generateSKU(categoryId, name) {
  const prefix = (name || 'PROD').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BB-${prefix}-${rand}`;
}

module.exports = { generateSKU };
