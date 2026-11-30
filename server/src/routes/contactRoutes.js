const express = require('express');
const router = express.Router();
const controller = require('../controllers/contactController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', controller.createMessage);
router.get('/', protect, adminOnly, controller.getMessages);
router.put('/:id', protect, adminOnly, controller.updateMessage);
router.delete('/:id', protect, adminOnly, controller.deleteMessage);

module.exports = router;
