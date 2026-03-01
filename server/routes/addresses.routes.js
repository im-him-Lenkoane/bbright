const router = require('express').Router();
const ctrl = require('../controllers/addresses.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/',           authenticate, ctrl.list);
router.post('/',          authenticate, ctrl.create);
router.put('/:id',        authenticate, ctrl.update);
router.delete('/:id',     authenticate, ctrl.remove);
router.put('/:id/default',authenticate, ctrl.setDefault);

module.exports = router;
