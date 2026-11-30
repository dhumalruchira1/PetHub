const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');

// POST /api/upload  (multipart/form-data, field name: image)
router.post('/', protect, upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('Please choose an image file to upload');
  }
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
