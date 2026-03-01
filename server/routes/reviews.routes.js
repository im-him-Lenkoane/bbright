const router = require('express').Router();
const ctrl = require('../controllers/reviews.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.get('/product/:productId',  ctrl.forProduct);
router.post('/',                   authenticate, upload.array('images', 4), ctrl.create);
router.put('/:id/approve',         authenticate, isAdmin, ctrl.approve);
router.delete('/:id',              authenticate, isAdmin, ctrl.remove);

module.exports = router;
