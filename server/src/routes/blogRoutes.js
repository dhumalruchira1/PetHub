const express = require('express');
const router = express.Router();
const controller = require('../controllers/blogController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', controller.getBlogs);
router.post('/', protect, adminOnly, controller.createBlog);
router.get('/:slug', controller.getBlog);
router.put('/:id', protect, adminOnly, controller.updateBlog);
router.delete('/:id', protect, adminOnly, controller.deleteBlog);

module.exports = router;
