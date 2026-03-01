const router = require('express').Router();
const ctrl = require('../controllers/delivery.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/options',        ctrl.options);
router.get('/slots',          ctrl.availableSlots);
router.post('/calculate-fee', ctrl.calculateFee);

module.exports = router;
