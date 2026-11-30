const express = require('express');
const router = express.Router();
const controller = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, controller.createOrder);
router.get('/mine', protect, controller.getMyOrders);
router.get('/', protect, adminOnly, controller.getAllOrders);
router.get('/:id', protect, controller.getOrder);
router.put('/:id/status', protect, adminOnly, controller.updateOrderStatus);
router.delete('/:id', protect, adminOnly, controller.deleteOrder);

module.exports = router;
