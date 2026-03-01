const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('OfficerInventory', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  officerId: { type: DataTypes.UUID, allowNull: false },
  productId: { type: DataTypes.UUID, allowNull: false },
  qtyAssigned: { type: DataTypes.INTEGER, defaultValue: 0 },
  qtySold: { type: DataTypes.INTEGER, defaultValue: 0 },
  qtyReturned: { type: DataTypes.INTEGER, defaultValue: 0 },
  qtyOnHand: {
    type: DataTypes.VIRTUAL,
    get() { return this.qtyAssigned - this.qtySold - this.qtyReturned; }
  },
  lastRestockedAt: { type: DataTypes.DATE }
}, { tableName: 'officer_inventory' });
