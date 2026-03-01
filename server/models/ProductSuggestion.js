const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('ProductSuggestion', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID },
  description: { type: DataTypes.TEXT, allowNull: false },
  imageUrl: { type: DataTypes.STRING },
  imageSearchQuery: { type: DataTypes.STRING },
  selectedImageUrl: { type: DataTypes.STRING },
  aiAnalysis: { type: DataTypes.JSONB },
  aiMatchedProducts: { type: DataTypes.JSONB },
  status: {
    type: DataTypes.ENUM('pending','reviewing','found_match','added_to_store','rejected'),
    defaultValue: 'pending'
  },
  adminNote: { type: DataTypes.TEXT },
  email: { type: DataTypes.STRING }
}, { tableName: 'product_suggestions' });
