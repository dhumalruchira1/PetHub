const express = require('express');
const router = express.Router();
const { chat, aiStatus } = require('../controllers/aiController');
const rateLimit = (req, res, next) => next();

router.get('/status', aiStatus);
router.post('/chat', rateLimit, chat);

module.exports = router;
