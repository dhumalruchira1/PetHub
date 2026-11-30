const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../middleware/asyncHandler');

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

exports.getDoctors = asyncHandler(async (req, res) => {
  const query = req.query.all === 'true' ? {} : { isActive: true };
  const doctors = await Doctor.find(query).sort({ createdAt: 1 });
  res.json(doctors);
});

exports.getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  res.json(doctor);
});

// GET /api/doctors/:id/slots?date=YYYY-MM-DD
exports.getSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date) {
    res.status(400);
    throw new Error('Please choose a date');
  }
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }

  const dayName = DAYS[new Date(`${date}T00:00:00`).getDay()];
  const worksToday = doctor.availableDays.includes(dayName);
  const booked = worksToday
    ? await Appointment.find({
        doctor: doctor._id,
        date,
        status: { $in: ['pending', 'confirmed'] },
      }).select('time')
    : [];
  const bookedTimes = booked.map((a) => a.time);

  res.json({
    date,
    dayName,
    worksToday,
    slots: doctor.slots.map((time) => ({ time, available: !bookedTimes.includes(time) })),
  });
});

exports.createDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json(doctor);
});

exports.updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  res.json(doctor);
});

exports.deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndDelete(req.params.id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  res.json({ message: 'Doctor removed' });
});
