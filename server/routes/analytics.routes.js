const router = require('express').Router();
const ctrl = require('../controllers/analytics.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');

router.post('/event',           authenticate, ctrl.trackEvent);
router.get('/dashboard',        authenticate, isAdmin, ctrl.dashboard);
router.get('/sales',            authenticate, isAdmin, ctrl.salesReport);
router.get('/products',         authenticate, isAdmin, ctrl.productAnalytics);
router.get('/customers',        authenticate, isAdmin, ctrl.customerAnalytics);
router.get('/age-groups',       authenticate, isAdmin, ctrl.ageGroupAnalytics);
router.get('/seasons',          authenticate, isAdmin, ctrl.seasonalAnalytics);
router.get('/categories',       authenticate, isAdmin, ctrl.categoryAnalytics);
router.get('/fulfillment',      authenticate, isAdmin, ctrl.fulfillmentAnalytics);
router.get('/export',           authenticate, isAdmin, ctrl.exportReport);

module.exports = router;
