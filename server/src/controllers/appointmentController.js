const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const asyncHandler = require('../middleware/asyncHandler');

// POST /api/appointments
exports.createAppointment = asyncHandler(async (req, res) => {
  const { doctor: doctorId, petName, petType, date, time, ownerName, ownerEmail, ownerPhone, reason } = req.body;

  if (!doctorId || !petName || !petType || !date || !time || !ownerName || !ownerEmail || !ownerPhone) {
    res.status(400);
    throw new Error('Please complete all required booking fields');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    res.status(400);
    throw new Error('Please choose a valid appointment date');
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(`${date}T00:00:00`) < today) {
    res.status(400);
    throw new Error('Appointment date cannot be in the past');
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  if (!doctor.slots.includes(time)) {
    res.status(400);
    throw new Error('That time slot is not offered by this doctor');
  }

  const clash = await Appointment.findOne({
    doctor: doctor._id,
    date,
    time,
    status: { $in: ['pending', 'confirmed'] },
  });
  if (clash) {
    res.status(400);
    throw new Error('That time slot has just been booked. Please pick another slot.');
  }

  const appointment = await Appointment.create({
    user: req.user._id,
    doctor: doctor._id,
    petName,
    petType,
    date,
    time,
    ownerName,
    ownerEmail,
    ownerPhone,
    reason: reason || '',
    fee: doctor.fee,
  });

  const populated = await appointment.populate('doctor', 'name specialization image fee');
  res.status(201).json(populated);
});

// GET /api/appointments/mine
exports.getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ user: req.user._id })
    .populate('doctor', 'name specialization image fee')
    .sort({ date: -1, createdAt: -1 });
  res.json(appointments);
});

// PATCH /api/appointments/:id/cancel
exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  const isOwner = String(appointment.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You can only cancel your own appointments');
  }
  if (['completed', 'cancelled'].includes(appointment.status)) {
    res.status(400);
    throw new Error(`This appointment is already ${appointment.status}`);
  }
  appointment.status = 'cancelled';
  await appointment.save();
  res.json({ message: 'Appointment cancelled', appointment });
});

// ---- Admin ----
exports.getAllAppointments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
  const appointments = await Appointment.find(filter)
    .populate('doctor', 'name specialization')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(appointments);
});

exports.updateAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('doctor', 'name specialization')
    .populate('user', 'name email');
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  res.json(appointment);
});

exports.deleteAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByIdAndDelete(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  res.json({ message: 'Appointment deleted' });
});
