const express = require('express');
const router = express.Router();
const controller = require('../controllers/appointmentController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, controller.createAppointment);
router.get('/mine', protect, controller.getMyAppointments);
router.patch('/:id/cancel', protect, controller.cancelAppointment);

router.get('/', protect, adminOnly, controller.getAllAppointments);
router.put('/:id', protect, adminOnly, controller.updateAppointment);
router.delete('/:id', protect, adminOnly, controller.deleteAppointment);

module.exports = router;
