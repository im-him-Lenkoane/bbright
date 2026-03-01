const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Product', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  sku: { type: DataTypes.STRING, allowNull: false, unique: true },
  categoryId: { type: DataTypes.UUID },
  description: { type: DataTypes.TEXT },
  shortDescription: { type: DataTypes.STRING(500) },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  comparePrice: { type: DataTypes.DECIMAL(10, 2) },
  costPrice: { type: DataTypes.DECIMAL(10, 2) },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  lowStockThreshold: { type: DataTypes.INTEGER, defaultValue: 5 },
  status: {
    type: DataTypes.ENUM('active', 'out_of_stock', 'draft', 'archived'),
    defaultValue: 'draft'
  },
  sectionTag: {
    type: DataTypes.ENUM('trending', 'new', 'hot', 'sale', 'none'),
    defaultValue: 'none'
  },
  ageRange: { type: DataTypes.STRING },
  ageGroupTarget: { type: DataTypes.STRING },
  gender: { type: DataTypes.ENUM('boys', 'girls', 'unisex'), defaultValue: 'unisex' },
  weight: { type: DataTypes.FLOAT },
  dimensions: { type: DataTypes.JSONB },
  tags: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  seasons: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  brand: { type: DataTypes.STRING },
  isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
  avgRating: { type: DataTypes.FLOAT, defaultValue: 0 },
  reviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  salesCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  viewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  isSocialPosted: { type: DataTypes.BOOLEAN, defaultValue: false },
  metaTitle: { type: DataTypes.STRING },
  metaDescription: { type: DataTypes.STRING }
}, { tableName: 'products' });
