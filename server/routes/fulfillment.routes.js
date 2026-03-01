const router = require('express').Router();
const ctrl = require('../controllers/fulfillment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin, isOfficer } = require('../middleware/role.middleware');

router.get('/',             ctrl.list);
router.get('/nearby',       ctrl.nearby);
router.get('/:id',          authenticate, ctrl.get);
router.post('/',            authenticate, isAdmin, ctrl.create);
router.put('/:id',          authenticate, isAdmin, ctrl.update);
router.delete('/:id',       authenticate, isAdmin, ctrl.remove);
router.get('/:id/orders',   authenticate, isOfficer, ctrl.officerOrders);

module.exports = router;
