// delivery.controller.js
const { FulfillmentOfficer } = require('../models/index');

exports.options = (req, res) => res.json([
  { type: 'express', label: 'Express Delivery', description: '1 business day', fee: 99, icon: '🚀', available: true },
  { type: 'normal', label: 'Standard Delivery', description: '3–5 business days', fee: 0, feeNote: 'Free on orders over R500', icon: '📦', available: true },
  { type: 'scheduled', label: 'Scheduled Delivery', description: 'Choose your date & time slot', fee: 49, icon: '📅', available: true }
]);

exports.availableSlots = (req, res) => {
  const slots = [];
  const today = new Date();
  for (let d = 1; d <= 14; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    if (date.getDay() !== 0) {
      slots.push({ date: date.toISOString().split('T')[0], timeSlots: ['08:00–12:00','12:00–16:00','16:00–19:00'] });
    }
  }
  res.json(slots);
};

exports.calculateFee = async (req, res) => {
  const { type, subtotal, lat, lng } = req.body;
  let fee = 0;
  if (subtotal < 500) {
    fee = type === 'express' ? 99 : type === 'scheduled' ? 49 : 0;
  }
  const eta = type === 'express' ? '1 business day' : type === 'scheduled' ? 'Your chosen date' : '3–5 business days';
  res.json({ fee, eta, type });
};
