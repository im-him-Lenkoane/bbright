// ─────────────────────────────────────────────────────────
// server/controllers/fulfillment.controller.js
// ─────────────────────────────────────────────────────────
const { FulfillmentOfficer, User, Order } = require('../models/index');
const { haversine } = require('../utils/haversine');

exports.list = async (req, res, next) => {
  try {
    const officers = await FulfillmentOfficer.findAll({ where: { isActive: true }, include: [{ model: User, as: 'user', attributes: ['firstName','lastName','email'] }] });
    res.json(officers);
  } catch (err) { next(err); }
};

exports.nearby = async (req, res, next) => {
  try {
    const { lat, lng } = req.query;
    const officers = await FulfillmentOfficer.findAll({ where: { isActive: true } });
    const nearby = officers.filter(o => haversine(lat, lng, o.lat, o.lng) <= o.radiusKm).map(o => ({
      ...o.toJSON(), distance: haversine(lat, lng, o.lat, o.lng).toFixed(1)
    }));
    res.json(nearby);
  } catch (err) { next(err); }
};

exports.get = async (req, res, next) => {
  try {
    const officer = await FulfillmentOfficer.findByPk(req.params.id, { include: [{ model: User, as: 'user', attributes: ['firstName','lastName','email'] }] });
    if (!officer) return res.status(404).json({ error: 'Officer not found' });
    res.json(officer);
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const officer = await FulfillmentOfficer.create(req.body);
    res.status(201).json(officer);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const officer = await FulfillmentOfficer.findByPk(req.params.id);
    if (!officer) return res.status(404).json({ error: 'Officer not found' });
    await officer.update(req.body);
    res.json(officer);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const officer = await FulfillmentOfficer.findByPk(req.params.id);
    if (!officer) return res.status(404).json({ error: 'Officer not found' });
    await officer.update({ isActive: false });
    res.json({ message: 'Officer deactivated' });
  } catch (err) { next(err); }
};

exports.officerOrders = async (req, res, next) => {
  try {
    const orders = await Order.findAll({ where: { officerId: req.params.id }, order: [['createdAt','DESC']] });
    res.json(orders);
  } catch (err) { next(err); }
};
