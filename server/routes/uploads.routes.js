const router = require('express').Router();
const ctrl = require('../controllers/uploads.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');

router.post('/image', authenticate, upload.single('image'), ctrl.uploadImage);
router.delete('/image', authenticate, ctrl.deleteImage);

module.exports = router;
