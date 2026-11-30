const express = require('express');
const router = express.Router();
const controller = require('../controllers/adoptionController');
const { protect, adminOnly } = require('../middleware/auth');

// Admin management (declared before /:id so "manage" is not treated as an id)
router.get('/manage/applications', protect, adminOnly, controller.getApplications);
router.put('/manage/applications/:id', protect, adminOnly, controller.updateApplication);
router.post('/manage', protect, adminOnly, controller.createListing);
router.put('/manage/:id', protect, adminOnly, controller.updateListing);
router.delete('/manage/:id', protect, adminOnly, controller.deleteListing);

router.get('/applications/mine', protect, controller.getMyApplications);

router.get('/', controller.getListings);
router.get('/:id', controller.getListing);
router.post('/:id/apply', protect, controller.apply);

module.exports = router;
