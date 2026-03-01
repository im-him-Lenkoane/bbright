const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('Order', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  orderNumber: { type: DataTypes.STRING, unique: true },
  userId: { type: DataTypes.UUID, allowNull: false },
  officerId: { type: DataTypes.UUID },
  addressId: { type: DataTypes.UUID },
  deliveryAddress: { type: DataTypes.JSONB },
  status: {
    type: DataTypes.ENUM('pending','confirmed','processing','dispatched','out_for_delivery','delivered','cancelled','refunded'),
    defaultValue: 'pending'
  },
  subtotal: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  deliveryFee: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  discount: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  total: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  discountCode: { type: DataTypes.STRING },
  loyaltyPointsUsed: { type: DataTypes.INTEGER, defaultValue: 0 },
  loyaltyPointsEarned: { type: DataTypes.INTEGER, defaultValue: 0 },
  notes: { type: DataTypes.TEXT },
  trackingUpdates: { type: DataTypes.JSONB, defaultValue: [] },
  estimatedDelivery: { type: DataTypes.DATE },
  deliveredAt: { type: DataTypes.DATE },
  season: { type: DataTypes.STRING },
  customerAgeGroup: { type: DataTypes.STRING }
}, {
  tableName: 'orders',
  hooks: {
    beforeCreate: async (order) => {
      const date = new Date();
      const rand = Math.floor(1000 + Math.random() * 9000);
      order.orderNumber = `BB-${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}-${rand}`;
      const month = date.getMonth();
      if (month >= 2 && month <= 4) order.season = 'Autumn';
      else if (month >= 5 && month <= 7) order.season = 'Winter';
      else if (month >= 8 && month <= 10) order.season = 'Spring';
      else order.season = 'Summer';
    }
  }
});
