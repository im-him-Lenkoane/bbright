const router = require('express').Router();
const ctrl = require('../controllers/suggestions.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');

router.post('/',               optionalAuth, ctrl.create);
router.post('/image-search',   optionalAuth, ctrl.imageSearch);
router.post('/ai-analyse',     optionalAuth, ctrl.aiAnalyse);

// Admin
router.get('/admin/all',       authenticate, isAdmin, ctrl.adminList);
router.put('/:id/status',      authenticate, isAdmin, ctrl.updateStatus);

module.exports = router;
