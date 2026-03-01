const router = require('express').Router();
const ctrl = require('../controllers/social.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');

router.get('/',              authenticate, isAdmin, ctrl.list);
router.post('/post-now',     authenticate, isAdmin, ctrl.postNow);
router.post('/schedule',     authenticate, isAdmin, ctrl.schedule);
router.delete('/:id',        authenticate, isAdmin, ctrl.cancel);
router.get('/accounts',      authenticate, isAdmin, ctrl.connectedAccounts);

module.exports = router;
