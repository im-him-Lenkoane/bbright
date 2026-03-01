const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('AnalyticsEvent', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID },
  sessionId: { type: DataTypes.STRING },
  event: { type: DataTypes.STRING, allowNull: false },
  productId: { type: DataTypes.UUID },
  categoryId: { type: DataTypes.UUID },
  orderId: { type: DataTypes.UUID },
  value: { type: DataTypes.DECIMAL(10,2) },
  metadata: { type: DataTypes.JSONB },
  ip: { type: DataTypes.STRING },
  userAgent: { type: DataTypes.STRING },
  ageGroup: { type: DataTypes.STRING },
  season: { type: DataTypes.STRING }
}, { tableName: 'analytics_events', timestamps: true, updatedAt: false });
