const router = require('express').Router();
const ctrl = require('../controllers/notifications.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/',           authenticate, ctrl.list);
router.put('/read-all',   authenticate, ctrl.markAllRead);
router.put('/:id/read',   authenticate, ctrl.markRead);
router.delete('/:id',     authenticate, ctrl.remove);

module.exports = router;
