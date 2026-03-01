const router = require('express').Router();
const ctrl = require('../controllers/products.controller');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.get('/',                   optionalAuth, ctrl.list);
router.get('/featured',           ctrl.featured);
router.get('/search',             ctrl.search);
router.get('/section/:tag',       ctrl.bySection);
router.get('/:id',                optionalAuth, ctrl.get);

// Admin only
router.post('/',                  authenticate, isAdmin, upload.array('images', 8), ctrl.create);
router.put('/:id',                authenticate, isAdmin, upload.array('images', 8), ctrl.update);
router.delete('/:id',             authenticate, isAdmin, ctrl.remove);
router.patch('/:id/status',       authenticate, isAdmin, ctrl.updateStatus);
router.post('/bulk-import',       authenticate, isAdmin, upload.single('file'), ctrl.bulkImport);
router.post('/:id/social',        authenticate, isAdmin, ctrl.queueSocialPost);

module.exports = router;
