const router = require('express').Router();

router.use('/auth',          require('./auth.routes'));
router.use('/products',      require('./products.routes'));
router.use('/categories',    require('./categories.routes'));
router.use('/orders',        require('./orders.routes'));
router.use('/payments',      require('./payments.routes'));
router.use('/delivery',      require('./delivery.routes'));
router.use('/fulfillment',   require('./fulfillment.routes'));
router.use('/inventory',     require('./inventory.routes'));
router.use('/complaints',    require('./complaints.routes'));
router.use('/suggestions',   require('./suggestions.routes'));
router.use('/reviews',       require('./reviews.routes'));
router.use('/analytics',     require('./analytics.routes'));
router.use('/social',        require('./social.routes'));
router.use('/notifications', require('./notifications.routes'));
router.use('/loyalty',       require('./loyalty.routes'));
router.use('/addresses',     require('./addresses.routes'));
router.use('/uploads',       require('./uploads.routes'));
router.use('/admin',         require('./admin.routes'));

module.exports = router;
