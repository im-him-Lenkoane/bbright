const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('StockTransfer', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  officerId: { type: DataTypes.UUID, allowNull: false },
  productId: { type: DataTypes.UUID, allowNull: false },
  qty: { type: DataTypes.INTEGER, allowNull: false },
  sentBy: { type: DataTypes.UUID },
  status: {
    type: DataTypes.ENUM('pending','in_transit','received','rejected'),
    defaultValue: 'pending'
  },
  notes: { type: DataTypes.TEXT },
  sentAt: { type: DataTypes.DATE },
  receivedAt: { type: DataTypes.DATE }
}, { tableName: 'stock_transfers' });
