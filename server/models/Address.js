const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Address', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  label: { type: DataTypes.STRING, defaultValue: 'Home' },
  street: { type: DataTypes.STRING, allowNull: false },
  suburb: { type: DataTypes.STRING },
  city: { type: DataTypes.STRING, allowNull: false },
  province: { type: DataTypes.STRING, allowNull: false },
  postalCode: { type: DataTypes.STRING },
  country: { type: DataTypes.STRING, defaultValue: 'South Africa' },
  lat: { type: DataTypes.FLOAT },
  lng: { type: DataTypes.FLOAT },
  isDefault: { type: DataTypes.BOOLEAN, defaultValue: false },
  instructions: { type: DataTypes.TEXT }
}, { tableName: 'addresses' });
