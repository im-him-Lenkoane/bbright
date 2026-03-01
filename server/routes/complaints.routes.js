const router = require('express').Router();
const ctrl = require('../controllers/complaints.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { isAdmin } = require('../middleware/role.middleware');
const { upload } = require('../middleware/upload.middleware');

router.post('/',                    authenticate, ctrl.create);
router.get('/',                     authenticate, ctrl.myComplaints);
router.get('/:id',                  authenticate, ctrl.get);
router.post('/:id/message',         authenticate, upload.array('attachments', 4), ctrl.addMessage);

// Admin
router.get('/admin/all',            authenticate, isAdmin, ctrl.adminList);
router.put('/:id/status',           authenticate, isAdmin, ctrl.updateStatus);
router.put('/:id/assign',           authenticate, isAdmin, ctrl.assign);
router.post('/:id/ai-suggest',      authenticate, isAdmin, ctrl.aiSuggestResolution);

module.exports = router;
