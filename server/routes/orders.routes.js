const router = require('express').Router();
const ctrl = require('../controllers/orders.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin, isOfficer } = require('../middleware/role.middleware');
const { checkCODEligibility } = require('../middleware/geo.middleware');

router.post('/',              authenticate, checkCODEligibility, ctrl.create);
router.get('/',               authenticate, ctrl.myOrders);
router.get('/:id',            authenticate, ctrl.get);
router.get('/:id/track',      authenticate, ctrl.track);
router.put('/:id/cancel',     authenticate, ctrl.cancel);

// Admin
router.get('/admin/all',      authenticate, isAdmin, ctrl.adminList);
router.put('/:id/status',     authenticate, isOfficer, ctrl.updateStatus);
router.put('/:id/assign',     authenticate, isAdmin, ctrl.assignOfficer);
router.put('/:id/delivery',   authenticate, isOfficer, ctrl.updateDeliveryLocation);

module.exports = router;
