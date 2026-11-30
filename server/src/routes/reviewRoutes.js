const express = require('express');
const router = express.Router();
const controller = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', protect, adminOnly, controller.getAllReviews);
router.put('/admin/:id', protect, adminOnly, controller.updateReview);

router.get('/', controller.getReviews);
router.post('/', protect, controller.submitReview);
router.get('/mine', protect, controller.getMyReview);
router.delete('/:id', protect, controller.deleteReview);

module.exports = router;
