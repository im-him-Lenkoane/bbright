const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.post('/register',        ctrl.register);
router.post('/login',           ctrl.login);
router.post('/logout',          authenticate, ctrl.logout);
router.get('/me',               authenticate, ctrl.getMe);
router.put('/me',               authenticate, ctrl.updateMe);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password',  ctrl.resetPassword);
router.post('/refresh-token',   ctrl.refreshToken);

module.exports = router;
