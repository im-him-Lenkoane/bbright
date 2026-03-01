const router = require('express').Router();
const ctrl = require('../controllers/inventory.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin, isOfficer } = require('../middleware/role.middleware');

router.get('/officer/:officerId',    authenticate, isOfficer, ctrl.officerInventory);
router.get('/transfers',             authenticate, isAdmin, ctrl.transfers);
router.post('/transfer',             authenticate, isAdmin, ctrl.sendStock);
router.put('/transfer/:id/receive',  authenticate, isOfficer, ctrl.receiveStock);
router.get('/low-stock',             authenticate, isAdmin, ctrl.lowStock);
router.get('/overview',              authenticate, isAdmin, ctrl.overview);

module.exports = router;
