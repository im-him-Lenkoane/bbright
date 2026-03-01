const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('ComplaintMessage', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  complaintId: { type: DataTypes.UUID, allowNull: false },
  userId: { type: DataTypes.UUID, allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  attachments: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  isInternal: { type: DataTypes.BOOLEAN, defaultValue: false },
  isAI: { type: DataTypes.BOOLEAN, defaultValue: false }
}, { tableName: 'complaint_messages' });
