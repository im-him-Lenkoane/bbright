const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('LoyaltyTransaction', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  orderId: { type: DataTypes.UUID },
  type: { type: DataTypes.ENUM('earn','redeem','expire','bonus','refund'), allowNull: false },
  points: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.STRING },
  expiresAt: { type: DataTypes.DATE }
}, { tableName: 'loyalty_transactions' });
