const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  orderId: { type: DataTypes.UUID, allowNull: false },
  method: {
    type: DataTypes.ENUM('card','ozow','payfast','snapscan','zapper','eft','cod','mobicred','payflex','loyalty'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending','processing','completed','failed','refunded'),
    defaultValue: 'pending'
  },
  amount: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  currency: { type: DataTypes.STRING, defaultValue: 'ZAR' },
  gatewayRef: { type: DataTypes.STRING },
  gatewayResponse: { type: DataTypes.JSONB },
  paidAt: { type: DataTypes.DATE }
}, { tableName: 'payments' });
