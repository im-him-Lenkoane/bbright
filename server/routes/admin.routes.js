const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isSuperAdmin } = require('../middleware/role.middleware');
const { User } = require('../models/index');

// Manage admin users (super admin only)
router.get('/users',          authenticate, isSuperAdmin, async (req, res) => {
  const users = await User.findAll({ where: { role: ['product_admin','fulfillment_officer','super_admin'] }, attributes: { exclude: ['password'] } });
  res.json(users);
});

router.post('/users',         authenticate, isSuperAdmin, ctrl.createAdminUser);
router.put('/users/:id/role', authenticate, isSuperAdmin, ctrl.changeRole);
router.delete('/users/:id',   authenticate, isSuperAdmin, ctrl.deleteUser);

module.exports = router;
