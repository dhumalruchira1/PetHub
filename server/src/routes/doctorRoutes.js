const express = require('express');
const router = express.Router();
const controller = require('../controllers/doctorController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', controller.getDoctors);
router.get('/:id/slots', controller.getSlots);
router.get('/:id', controller.getDoctor);
router.post('/', protect, adminOnly, controller.createDoctor);
router.put('/:id', protect, adminOnly, controller.updateDoctor);
router.delete('/:id', protect, adminOnly, controller.deleteDoctor);

module.exports = router;
