const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('FulfillmentOfficer', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING },
  locationName: { type: DataTypes.STRING, allowNull: false },
  address: { type: DataTypes.TEXT },
  lat: { type: DataTypes.FLOAT, allowNull: false },
  lng: { type: DataTypes.FLOAT, allowNull: false },
  radiusKm: { type: DataTypes.INTEGER, defaultValue: 50 },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  acceptsCOD: { type: DataTypes.BOOLEAN, defaultValue: true },
  bankName: { type: DataTypes.STRING },
  bankAccount: { type: DataTypes.STRING },
  commissionRate: { type: DataTypes.FLOAT, defaultValue: 10 },
  totalDeliveries: { type: DataTypes.INTEGER, defaultValue: 0 },
  rating: { type: DataTypes.FLOAT, defaultValue: 5.0 }
}, { tableName: 'fulfillment_officers' });
