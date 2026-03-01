const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Review', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  productId: { type: DataTypes.UUID, allowNull: false },
  userId: { type: DataTypes.UUID, allowNull: false },
  orderId: { type: DataTypes.UUID },
  rating: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  title: { type: DataTypes.STRING },
  body: { type: DataTypes.TEXT },
  images: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  isVerifiedPurchase: { type: DataTypes.BOOLEAN, defaultValue: false },
  isApproved: { type: DataTypes.BOOLEAN, defaultValue: false },
  helpfulCount: { type: DataTypes.INTEGER, defaultValue: 0 }
}, { tableName: 'reviews' });
