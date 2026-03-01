const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('SocialPostQueue', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  productId: { type: DataTypes.UUID },
  scheduledBy: { type: DataTypes.UUID },
  platforms: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false },
  caption: { type: DataTypes.TEXT },
  imageUrl: { type: DataTypes.STRING },
  hashtags: { type: DataTypes.ARRAY(DataTypes.STRING), defaultValue: [] },
  scheduledAt: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('queued','posting','posted','failed'), defaultValue: 'queued' },
  results: { type: DataTypes.JSONB, defaultValue: {} },
  errorLog: { type: DataTypes.TEXT }
}, { tableName: 'social_post_queue' });
