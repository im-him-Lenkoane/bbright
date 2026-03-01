const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Discount', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  code: { type: DataTypes.STRING, unique: true, allowNull: false },
  type: { type: DataTypes.ENUM('percent','fixed'), allowNull: false },
  value: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  minOrderAmount: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  maxUses: { type: DataTypes.INTEGER },
  usedCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  validFrom: { type: DataTypes.DATE },
  validTo: { type: DataTypes.DATE },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  appliesTo: { type: DataTypes.ENUM('all','category','product'), defaultValue: 'all' },
  appliesToId: { type: DataTypes.UUID }
}, { tableName: 'discounts' });
