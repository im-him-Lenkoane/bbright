const router = require('express').Router();
const ctrl = require('../controllers/categories.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');

router.get('/',       ctrl.list);
router.get('/:id',    ctrl.get);
router.post('/',      authenticate, isAdmin, ctrl.create);
router.put('/:id',    authenticate, isAdmin, ctrl.update);
router.delete('/:id', authenticate, isAdmin, ctrl.remove);

module.exports = router;
