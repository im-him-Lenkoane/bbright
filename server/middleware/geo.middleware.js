const { haversine } = require('../utils/haversine');
const { FulfillmentOfficer } = require('../models/index');

async function checkCODEligibility(req, res, next) {
  const { lat, lng, paymentMethod } = req.body;
  if (paymentMethod !== 'cod') return next();
  if (!lat || !lng) return res.status(400).json({ error: 'Location required for Cash on Delivery' });

  const officers = await FulfillmentOfficer.findAll({ where: { isActive: true, acceptsCOD: true } });
  const nearbyOfficer = officers.find(o => {
    const dist = haversine(lat, lng, o.lat, o.lng);
    return dist <= (o.radiusKm || 50);
  });

  if (!nearbyOfficer) {
    return res.status(400).json({
      error: 'Cash on Delivery not available in your area',
      message: 'No fulfillment officer within 50km of your location. Please choose another payment method.'
    });
  }

  req.nearbyOfficer = nearbyOfficer;
  next();
}

module.exports = { checkCODEligibility };
