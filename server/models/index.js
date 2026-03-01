const { sequelize } = require('../config/db');
const User = require('./User');
const Address = require('./Address');
const Category = require('./Category');
const Product = require('./Product');
const ProductVariant = require('./ProductVariant');
const ProductImage = require('./ProductImage');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const Delivery = require('./Delivery');
const FulfillmentOfficer = require('./FulfillmentOfficer');
const OfficerInventory = require('./OfficerInventory');
const StockTransfer = require('./StockTransfer');
const Complaint = require('./Complaint');
const ComplaintMessage = require('./ComplaintMessage');
const ProductSuggestion = require('./ProductSuggestion');
const Review = require('./Review');
const LoyaltyTransaction = require('./LoyaltyTransaction');
const Notification = require('./Notification');
const SocialPostQueue = require('./SocialPostQueue');
const AnalyticsEvent = require('./AnalyticsEvent');
const Discount = require('./Discount');
const Wishlist = require('./Wishlist');

// ── User associations ─────────────────────────────────────
User.hasMany(Address, { foreignKey: 'userId', as: 'addresses' });
Address.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'customer' });

User.hasMany(Complaint, { foreignKey: 'userId', as: 'complaints' });
Complaint.belongsTo(User, { foreignKey: 'userId', as: 'customer' });

User.hasMany(ProductSuggestion, { foreignKey: 'userId' });
ProductSuggestion.belongsTo(User, { foreignKey: 'userId', as: 'customer' });

User.hasMany(Review, { foreignKey: 'userId' });
Review.belongsTo(User, { foreignKey: 'userId', as: 'customer' });

User.hasMany(LoyaltyTransaction, { foreignKey: 'userId' });
User.hasMany(Notification, { foreignKey: 'userId' });
User.hasMany(Wishlist, { foreignKey: 'userId' });

// ── Product associations ──────────────────────────────────
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

Product.hasMany(ProductVariant, { foreignKey: 'productId', as: 'variants' });
ProductVariant.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(ProductImage, { foreignKey: 'productId', as: 'images' });
ProductImage.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(Review, { foreignKey: 'productId', as: 'reviews' });
Review.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(Wishlist, { foreignKey: 'productId' });
Wishlist.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

// ── Order associations ────────────────────────────────────
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Order.hasOne(Payment, { foreignKey: 'orderId', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'orderId' });

Order.hasOne(Delivery, { foreignKey: 'orderId', as: 'delivery' });
Delivery.belongsTo(Order, { foreignKey: 'orderId' });

OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
OrderItem.belongsTo(ProductVariant, { foreignKey: 'variantId', as: 'variant' });

Order.hasMany(Complaint, { foreignKey: 'orderId' });
Complaint.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

// ── Fulfillment associations ──────────────────────────────
FulfillmentOfficer.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(FulfillmentOfficer, { foreignKey: 'userId' });

FulfillmentOfficer.hasMany(OfficerInventory, { foreignKey: 'officerId', as: 'inventory' });
OfficerInventory.belongsTo(FulfillmentOfficer, { foreignKey: 'officerId', as: 'officer' });
OfficerInventory.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

FulfillmentOfficer.hasMany(StockTransfer, { foreignKey: 'officerId', as: 'transfers' });
StockTransfer.belongsTo(FulfillmentOfficer, { foreignKey: 'officerId', as: 'officer' });
StockTransfer.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
StockTransfer.belongsTo(User, { foreignKey: 'sentBy', as: 'sender' });

Order.belongsTo(FulfillmentOfficer, { foreignKey: 'officerId', as: 'officer' });

// ── Complaint associations ────────────────────────────────
Complaint.hasMany(ComplaintMessage, { foreignKey: 'complaintId', as: 'messages' });
ComplaintMessage.belongsTo(Complaint, { foreignKey: 'complaintId' });
ComplaintMessage.belongsTo(User, { foreignKey: 'userId', as: 'author' });

// ── Social ────────────────────────────────────────────────
SocialPostQueue.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
SocialPostQueue.belongsTo(User, { foreignKey: 'scheduledBy', as: 'scheduler' });

module.exports = {
  sequelize,
  User, Address, Category, Product, ProductVariant, ProductImage,
  Order, OrderItem, Payment, Delivery,
  FulfillmentOfficer, OfficerInventory, StockTransfer,
  Complaint, ComplaintMessage, ProductSuggestion,
  Review, LoyaltyTransaction, Notification,
  SocialPostQueue, AnalyticsEvent, Discount, Wishlist
};
