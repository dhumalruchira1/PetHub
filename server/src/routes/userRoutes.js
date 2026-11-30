const express = require('express');
const router = express.Router();
const controller = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/notifications', protect, controller.getNotifications);

router.get('/', protect, adminOnly, controller.getUsers);
router.put('/:id', protect, adminOnly, controller.updateUser);
router.delete('/:id', protect, adminOnly, controller.deleteUser);

module.exports = router;
