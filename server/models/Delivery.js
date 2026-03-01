const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Delivery', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  orderId: { type: DataTypes.UUID, allowNull: false },
  type: { type: DataTypes.ENUM('express','normal','scheduled'), allowNull: false },
  fee: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  scheduledDate: { type: DataTypes.DATEONLY },
  scheduledTimeSlot: { type: DataTypes.STRING },
  estimatedArrival: { type: DataTypes.DATE },
  trackingNumber: { type: DataTypes.STRING },
  courierName: { type: DataTypes.STRING },
  currentLat: { type: DataTypes.FLOAT },
  currentLng: { type: DataTypes.FLOAT },
  status: {
    type: DataTypes.ENUM('pending','assigned','collected','in_transit','nearby','delivered'),
    defaultValue: 'pending'
  },
  proofOfDelivery: { type: DataTypes.STRING },
  notes: { type: DataTypes.TEXT }
}, { tableName: 'deliveries' });
