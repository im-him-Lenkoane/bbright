const router = require('express').Router();
const ctrl = require('../controllers/loyalty.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/balance',      authenticate, ctrl.balance);
router.get('/history',      authenticate, ctrl.history);
router.post('/redeem',      authenticate, ctrl.redeem);

module.exports = router;
