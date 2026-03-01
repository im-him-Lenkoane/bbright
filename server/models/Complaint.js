const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Complaint', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  ticketNumber: { type: DataTypes.STRING, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  orderId: { type: DataTypes.UUID },
  type: {
    type: DataTypes.ENUM('damaged_item','wrong_item','missing_item','late_delivery','refund_request','general','other'),
    allowNull: false
  },
  subject: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  status: {
    type: DataTypes.ENUM('open','in_progress','awaiting_customer','resolved','closed'),
    defaultValue: 'open'
  },
  priority: {
    type: DataTypes.ENUM('low','medium','high','urgent'),
    defaultValue: 'medium'
  },
  aiSummary: { type: DataTypes.TEXT },
  aiSuggestedResolution: { type: DataTypes.TEXT },
  assignedTo: { type: DataTypes.UUID },
  resolvedAt: { type: DataTypes.DATE },
  satisfactionRating: { type: DataTypes.INTEGER }
}, {
  tableName: 'complaints',
  hooks: {
    beforeCreate: async (c) => {
      const rand = Math.floor(10000 + Math.random() * 90000);
      c.ticketNumber = `TKT-${rand}`;
    }
  }
});
