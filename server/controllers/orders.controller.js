const { Op } = require('sequelize');
const { Order, OrderItem, Product, ProductVariant, Delivery, Payment, FulfillmentOfficer, User, LoyaltyTransaction } = require('../models/index');
const { emailService } = require('../services/email.service');
const { getIO } = require('../config/socket');
const { haversine } = require('../utils/haversine');
const { paginate } = require('../utils/paginate');

exports.create = async (req, res, next) => {
  try {
    const { items, addressId, deliveryAddress, deliveryType, paymentMethod, discountCode, loyaltyPointsToUse, scheduledDate, scheduledTimeSlot, lat, lng } = req.body;

    // Calculate totals
    let subtotal = 0;
    const itemDetails = [];
    for (const item of items) {
      const product = await Product.findByPk(item.productId);
      if (!product || product.status === 'out_of_stock') return res.status(400).json({ error: `${product?.name || 'Product'} is unavailable` });
      const unitPrice = parseFloat(product.price);
      subtotal += unitPrice * item.quantity;
      itemDetails.push({ ...item, product, unitPrice });
    }

    // Delivery fee
    const deliveryFees = { express: 99, normal: 0, scheduled: 49 };
    const deliveryFee = subtotal >= 500 ? 0 : (deliveryFees[deliveryType] || 0);

    // Assign officer based on proximity
    let officerId = null;
    if (lat && lng) {
      const officers = await FulfillmentOfficer.findAll({ where: { isActive: true } });
      const nearest = officers.sort((a, b) => haversine(lat, lng, a.lat, a.lng) - haversine(lat, lng, b.lat, b.lng))[0];
      if (nearest) officerId = nearest.id;
    }

    // Loyalty discount
    const loyaltyDiscount = loyaltyPointsToUse ? loyaltyPointsToUse * 0.1 : 0;
    const total = Math.max(0, subtotal + deliveryFee - loyaltyDiscount);

    // Create order
    const order = await Order.create({
      userId: req.user.id,
      officerId,
      addressId,
      deliveryAddress,
      subtotal,
      deliveryFee,
      discount: loyaltyDiscount,
      total,
      loyaltyPointsUsed: loyaltyPointsToUse || 0,
      loyaltyPointsEarned: Math.floor(total / 10),
      customerAgeGroup: req.user.ageGroup
    });

    // Create items
    for (const item of itemDetails) {
      await OrderItem.create({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productSnapshot: { name: item.product.name, sku: item.product.sku, image: null },
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.unitPrice * item.quantity
      });
      await item.product.increment('salesCount', { by: item.quantity });
      await item.product.decrement('stock', { by: item.quantity });
    }

    // Create delivery record
    const estDays = { express: 1, normal: 5, scheduled: null };
    const estimatedDelivery = scheduledDate ? new Date(scheduledDate) : new Date(Date.now() + (estDays[deliveryType] || 5) * 86400000);
    await Delivery.create({
      orderId: order.id,
      type: deliveryType,
      fee: deliveryFee,
      scheduledDate,
      scheduledTimeSlot,
      estimatedArrival: estimatedDelivery
    });

    // Create payment
    await Payment.create({ orderId: order.id, method: paymentMethod, amount: total, status: paymentMethod === 'cod' ? 'pending' : 'processing' });

    // Loyalty
    if (loyaltyPointsToUse) {
      await LoyaltyTransaction.create({ userId: req.user.id, orderId: order.id, type: 'redeem', points: -loyaltyPointsToUse, description: 'Redeemed at checkout' });
      await req.user.decrement('loyaltyPoints', { by: loyaltyPointsToUse });
    }
    await LoyaltyTransaction.create({ userId: req.user.id, orderId: order.id, type: 'earn', points: order.loyaltyPointsEarned, description: 'Purchase reward' });
    await req.user.increment('loyaltyPoints', { by: order.loyaltyPointsEarned });

    // Notifications
    const io = getIO();
    if (io) io.to('admin').emit('new_order', { orderNumber: order.orderNumber, total: order.total });

    await emailService.sendOrderConfirmation(req.user, order);

    res.status(201).json(order);
  } catch (err) { next(err); }
};

exports.myOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: Delivery, as: 'delivery' },
        { model: Payment, as: 'payment' }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(orders);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, ...(req.user.role === 'customer' ? { userId: req.user.id } : {}) },
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: Delivery, as: 'delivery' },
        { model: Payment, as: 'payment' },
        { model: FulfillmentOfficer, as: 'officer' },
        { model: User, as: 'customer', attributes: ['firstName','lastName','email','phone'] }
      ]
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) { next(err); }
};

exports.track = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: Delivery, as: 'delivery' }, { model: FulfillmentOfficer, as: 'officer' }]
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ status: order.status, delivery: order.delivery, trackingUpdates: order.trackingUpdates, officer: order.officer });
  } catch (err) { next(err); }
};

exports.cancel = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (!['pending','confirmed'].includes(order.status)) return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
    await order.update({ status: 'cancelled' });
    res.json({ message: 'Order cancelled' });
  } catch (err) { next(err); }
};

exports.adminList = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, officerId } = req.query;
    const where = {};
    if (status) where.status = status;
    if (officerId) where.officerId = officerId;
    const result = await paginate(Order, {
      where,
      include: [
        { model: User, as: 'customer', attributes: ['firstName','lastName','email'] },
        { model: FulfillmentOfficer, as: 'officer', attributes: ['name','locationName'] },
        { model: Payment, as: 'payment', attributes: ['method','status'] }
      ],
      order: [['createdAt','DESC']]
    }, page, limit);
    res.json(result);
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    const update = { status: req.body.status };
    if (req.body.status === 'delivered') update.deliveredAt = new Date();
    const trackingUpdate = { status: req.body.status, note: req.body.note, timestamp: new Date() };
    update.trackingUpdates = [...(order.trackingUpdates || []), trackingUpdate];
    await order.update(update);
    const io = getIO();
    if (io) io.to(`order:${order.id}`).emit('order_update', trackingUpdate);
    res.json(order);
  } catch (err) { next(err); }
};

exports.assignOfficer = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    await order.update({ officerId: req.body.officerId });
    res.json(order);
  } catch (err) { next(err); }
};

exports.updateDeliveryLocation = async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    const order = await Order.findByPk(req.params.id, { include: [{ model: Delivery, as: 'delivery' }] });
    if (order?.delivery) await order.delivery.update({ currentLat: lat, currentLng: lng });
    const io = getIO();
    if (io) io.to(`order:${order.id}`).emit('location_update', { lat, lng });
    res.json({ message: 'Location updated' });
  } catch (err) { next(err); }
};
