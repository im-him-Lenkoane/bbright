const { Review, Product, Order, OrderItem } = require('../models/index');

exports.forProduct = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({ where: { productId: req.params.productId, isApproved: true }, order: [['createdAt','DESC']], limit: 20 });
    res.json(reviews);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const { productId, orderId, rating, title, body } = req.body;
    const isVerified = orderId ? !!(await OrderItem.findOne({ where: { productId }, include: [{ model: Order, where: { id: orderId, userId: req.user.id } }] })) : false;
    const review = await Review.create({ productId, userId: req.user.id, orderId, rating, title, body, isVerifiedPurchase: isVerified });

    // Update product avg
    const all = await Review.findAll({ where: { productId, isApproved: true }, attributes: ['rating'] });
    const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
    await Product.update({ avgRating: avg, reviewCount: all.length }, { where: { id: productId } });
    res.status(201).json(review);
  } catch (err) { next(err); }
};

exports.approve = async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    await review.update({ isApproved: true });
    res.json(review);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    await Review.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted' });
  } catch (err) { next(err); }
};
