const { LoyaltyTransaction, User } = require('../models/index');

exports.balance = async (req, res) => res.json({ points: req.user.loyaltyPoints, value: (req.user.loyaltyPoints * 0.1).toFixed(2) });

exports.history = async (req, res, next) => {
  try {
    const history = await LoyaltyTransaction.findAll({ where: { userId: req.user.id }, order: [['createdAt','DESC']], limit: 30 });
    res.json(history);
  } catch(err){next(err);}
};

exports.redeem = async (req, res, next) => {
  try {
    const { points } = req.body;
    if (points > req.user.loyaltyPoints) return res.status(400).json({ error: 'Insufficient points' });
    await LoyaltyTransaction.create({ userId: req.user.id, type: 'redeem', points: -points, description: 'Manual redemption' });
    await req.user.decrement('loyaltyPoints', { by: points });
    res.json({ message: 'Points redeemed', discount: (points * 0.1).toFixed(2) });
  } catch(err){next(err);}
};
