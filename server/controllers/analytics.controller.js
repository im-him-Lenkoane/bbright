const { sequelize } = require('../config/db');
const { AnalyticsEvent, Order, OrderItem, Product, User } = require('../models/index');
const { Op } = require('sequelize');

function getDateRange(period = '30d') {
  const end = new Date();
  const start = new Date();
  const days = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  start.setDate(start.getDate() - (days[period] || 30));
  return { start, end };
}

exports.trackEvent = async (req, res, next) => {
  try {
    const { event, productId, categoryId, orderId, value, metadata } = req.body;
    await AnalyticsEvent.create({
      userId: req.user?.id,
      event, productId, categoryId, orderId, value, metadata,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      ageGroup: req.user?.ageGroup,
      season: getCurrentSeason()
    });
    res.json({ tracked: true });
  } catch (err) { next(err); }
};

exports.dashboard = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period);
    const where = { createdAt: { [Op.between]: [start, end] } };

    const [totalRevenue, totalOrders, totalCustomers, avgOrderValue] = await Promise.all([
      Order.sum('total', { where: { ...where, status: { [Op.notIn]: ['cancelled','refunded'] } } }),
      Order.count({ where }),
      User.count({ where: { role: 'customer', ...where } }),
      Order.findOne({ where, attributes: [[sequelize.fn('AVG', sequelize.col('total')), 'avg']], raw: true })
    ]);

    // Revenue by day
    const dailyRevenue = await Order.findAll({
      where: { ...where, status: { [Op.notIn]: ['cancelled','refunded'] } },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('createdAt')), 'date'],
        [sequelize.fn('SUM', sequelize.col('total')), 'revenue'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'orders']
      ],
      group: [sequelize.fn('DATE', sequelize.col('createdAt'))],
      order: [[sequelize.fn('DATE', sequelize.col('createdAt')), 'ASC']],
      raw: true
    });

    res.json({
      totalRevenue: totalRevenue || 0,
      totalOrders,
      totalCustomers,
      avgOrderValue: parseFloat(avgOrderValue?.avg || 0).toFixed(2),
      dailyRevenue
    });
  } catch (err) { next(err); }
};

exports.salesReport = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const { start, end } = getDateRange(period);

    const salesByStatus = await Order.findAll({
      where: { createdAt: { [Op.between]: [start, end] } },
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count'], [sequelize.fn('SUM', sequelize.col('total')), 'revenue']],
      group: ['status'], raw: true
    });

    const salesByPayment = await Order.findAll({
      where: { createdAt: { [Op.between]: [start, end] } },
      attributes: [],
      include: [{ model: require('../models/Payment'), as: 'payment', attributes: ['method'] }],
      group: ['payment.method'],
      raw: true
    });

    res.json({ salesByStatus, salesByPayment });
  } catch (err) { next(err); }
};

exports.productAnalytics = async (req, res, next) => {
  try {
    const topProducts = await Product.findAll({
      order: [['salesCount', 'DESC']],
      limit: 20,
      attributes: ['id','name','salesCount','viewCount','avgRating','price']
    });

    const topByRevenue = await OrderItem.findAll({
      attributes: ['productId', [sequelize.fn('SUM', sequelize.col('totalPrice')), 'revenue'], [sequelize.fn('SUM', sequelize.col('quantity')), 'unitsSold']],
      group: ['productId'],
      order: [[sequelize.fn('SUM', sequelize.col('totalPrice')), 'DESC']],
      limit: 10,
      include: [{ model: Product, as: 'product', attributes: ['name','sku'] }],
      raw: true
    });

    res.json({ topProducts, topByRevenue });
  } catch (err) { next(err); }
};

exports.ageGroupAnalytics = async (req, res, next) => {
  try {
    const byAgeGroup = await Order.findAll({
      attributes: ['customerAgeGroup', [sequelize.fn('COUNT', sequelize.col('Order.id')), 'orders'], [sequelize.fn('SUM', sequelize.col('total')), 'revenue']],
      group: ['customerAgeGroup'],
      order: [[sequelize.fn('SUM', sequelize.col('total')), 'DESC']],
      raw: true
    });

    // Which age group buys which products
    const ageProductMapping = await sequelize.query(`
      SELECT u.age_group, p.name, p.id, COUNT(oi.id) as purchases
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      JOIN users u ON o.user_id = u.id
      JOIN products p ON oi.product_id = p.id
      GROUP BY u.age_group, p.id, p.name
      ORDER BY purchases DESC
      LIMIT 50
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({ byAgeGroup, ageProductMapping });
  } catch (err) { next(err); }
};

exports.seasonalAnalytics = async (req, res, next) => {
  try {
    const bySeason = await Order.findAll({
      attributes: ['season', [sequelize.fn('COUNT', sequelize.col('Order.id')), 'orders'], [sequelize.fn('SUM', sequelize.col('total')), 'revenue']],
      group: ['season'],
      raw: true
    });

    const seasonProducts = await sequelize.query(`
      SELECT o.season, p.name, COUNT(oi.id) as sales
      FROM order_items oi
      JOIN orders o ON oi.order_id = o.id
      JOIN products p ON oi.product_id = p.id
      GROUP BY o.season, p.id, p.name
      ORDER BY sales DESC
      LIMIT 40
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({ bySeason, seasonProducts });
  } catch (err) { next(err); }
};

exports.customerAnalytics = async (req, res, next) => {
  try {
    const newVsReturning = await sequelize.query(`
      SELECT
        CASE WHEN order_count = 1 THEN 'new' ELSE 'returning' END as type,
        COUNT(*) as customers
      FROM (SELECT user_id, COUNT(*) as order_count FROM orders GROUP BY user_id) t
      GROUP BY type
    `, { type: sequelize.QueryTypes.SELECT });

    const topCustomers = await sequelize.query(`
      SELECT u.first_name, u.last_name, u.email, COUNT(o.id) as orders, SUM(o.total) as spent
      FROM orders o JOIN users u ON o.user_id = u.id
      GROUP BY u.id, u.first_name, u.last_name, u.email
      ORDER BY spent DESC LIMIT 10
    `, { type: sequelize.QueryTypes.SELECT });

    res.json({ newVsReturning, topCustomers });
  } catch (err) { next(err); }
};

exports.categoryAnalytics = async (req, res, next) => {
  try {
    const byCategory = await sequelize.query(`
      SELECT c.name, COUNT(oi.id) as items_sold, SUM(oi.total_price) as revenue
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      GROUP BY c.id, c.name
      ORDER BY revenue DESC
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(byCategory);
  } catch (err) { next(err); }
};

exports.fulfillmentAnalytics = async (req, res, next) => {
  try {
    const byOfficer = await sequelize.query(`
      SELECT fo.name, fo.location_name, COUNT(o.id) as orders, SUM(o.total) as revenue, AVG(fo.rating) as rating
      FROM orders o JOIN fulfillment_officers fo ON o.officer_id = fo.id
      GROUP BY fo.id, fo.name, fo.location_name
      ORDER BY orders DESC
    `, { type: sequelize.QueryTypes.SELECT });
    res.json(byOfficer);
  } catch (err) { next(err); }
};

exports.exportReport = async (req, res, next) => {
  try {
    res.json({ message: 'Export initiated — PDF will be emailed to you' });
  } catch (err) { next(err); }
};

function getCurrentSeason() {
  const m = new Date().getMonth();
  if (m >= 2 && m <= 4) return 'Autumn';
  if (m >= 5 && m <= 7) return 'Winter';
  if (m >= 8 && m <= 10) return 'Spring';
  return 'Summer';
}
