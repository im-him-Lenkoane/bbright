const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  firstName: { type: DataTypes.STRING, allowNull: false },
  lastName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
  password: { type: DataTypes.STRING, allowNull: false },
  phone: { type: DataTypes.STRING },
  role: {
    type: DataTypes.ENUM('customer', 'product_admin', 'fulfillment_officer', 'super_admin'),
    defaultValue: 'customer'
  },
  loyaltyPoints: { type: DataTypes.INTEGER, defaultValue: 0 },
  dateOfBirth: { type: DataTypes.DATEONLY },
  gender: { type: DataTypes.ENUM('male', 'female', 'other', 'prefer_not_to_say') },
  ageGroup: { type: DataTypes.STRING },
  isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  fcmToken: { type: DataTypes.TEXT },
  lastLogin: { type: DataTypes.DATE },
  passwordResetToken: { type: DataTypes.STRING },
  passwordResetExpires: { type: DataTypes.DATE },
  avatar: { type: DataTypes.STRING }
}, {
  tableName: 'users',
  hooks: {
    beforeCreate: async (u) => { if (u.password) u.password = await bcrypt.hash(u.password, 12); },
    beforeUpdate: async (u) => { if (u.changed('password')) u.password = await bcrypt.hash(u.password, 12); }
  }
});

User.prototype.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

User.prototype.toSafeJSON = function() {
  const obj = this.toJSON();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  return obj;
};

module.exports = User;
