const User = require('../models/User');
const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const AdoptionApplication = require('../models/AdoptionApplication');
const Order = require('../models/Order');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/users (admin)
exports.getUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
  }
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json(users.map((u) => u.toSafeJSON()));
});

// PUT /api/users/:id (admin)
exports.updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  ['name', 'phone', 'city', 'role', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });
  const saved = await user.save();
  res.json(saved.toSafeJSON());
});

// DELETE /api/users/:id (admin)
exports.deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot delete your own admin account');
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  await Promise.all([
    Pet.deleteMany({ owner: user._id }),
    Appointment.deleteMany({ user: user._id }),
    AdoptionApplication.deleteMany({ user: user._id }),
    Order.deleteMany({ user: user._id }),
  ]);
  res.json({ message: 'User and related records deleted' });
});

// GET /api/users/notifications
exports.getNotifications = asyncHandler(async (req, res) => {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  const in14Days = new Date(today.getTime() + 14 * 86400000).toISOString().slice(0, 10);

  const [pets, appointments, applications, orders] = await Promise.all([
    Pet.find({ owner: req.user._id }),
    Appointment.find({ user: req.user._id }).populate('doctor', 'name specialization'),
    AdoptionApplication.find({ user: req.user._id }).populate('pet', 'name'),
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(5),
  ]);

  const notifications = [];

  // Upcoming + past appointments
  appointments.forEach((a) => {
    if (a.status === 'cancelled') return;
    if (a.date >= iso) {
      notifications.push({
        type: 'appointment',
        tone: a.status === 'confirmed' ? 'success' : 'info',
        title: `Appointment ${a.status}`,
        message: `${a.petName} with Dr. ${a.doctor?.name || 'veterinarian'} on ${a.date} at ${a.time}`,
        link: '/dashboard/appointments',
      });
    }
  });

  // Vaccination due dates (next 60 days or overdue)
  pets.forEach((pet) => {
    pet.vaccinations.forEach((v) => {
      if (!v.nextDue) return;
      const due = new Date(v.nextDue).toISOString().slice(0, 10);
      if (due < iso) {
        notifications.push({
          type: 'vaccination',
          tone: 'danger',
          title: `${pet.name}'s ${v.name} is overdue`,
          message: `Was due on ${due}. Book a vet visit to keep ${pet.name} protected.`,
          link: '/dashboard/pets',
        });
      } else if (due <= new Date(today.getTime() + 60 * 86400000).toISOString().slice(0, 10)) {
        notifications.push({
          type: 'vaccination',
          tone: 'warn',
          title: `${pet.name}'s ${v.name} is due soon`,
          message: `Due on ${due}.`,
          link: '/dashboard/pets',
        });
      }
    });
    pet.medications.forEach((m) => {
      if (m.endDate && new Date(m.endDate) >= today) {
        notifications.push({
          type: 'medicine',
          tone: 'info',
          title: `Medicine reminder: ${m.name}`,
          message: `${m.dosage || 'As prescribed'} - ${m.frequency} for ${pet.name}.`,
          link: '/dashboard/pets',
        });
      }
    });
  });

  applications.forEach((a) => {
    notifications.push({
      type: 'adoption',
      tone: a.status === 'approved' ? 'success' : a.status === 'rejected' ? 'danger' : 'info',
      title: `Adoption application ${a.status}`,
      message: `Your application to adopt ${a.pet?.name || 'a pet'} is ${a.status}.`,
      link: '/dashboard/applications',
    });
  });

  orders.slice(0, 3).forEach((o) => {
    notifications.push({
      type: 'order',
      tone: 'info',
      title: `Order ${o.orderNumber} is ${o.status}`,
      message: `Total ₹${o.total}. You can track it in My Orders.`,
      link: '/dashboard/orders',
    });
  });

  // Upcoming appointment reminder window
  const next14 = appointments.filter((a) => a.date >= iso && a.date <= in14Days && a.status !== 'cancelled');
  notifications.unshift({
    type: 'summary',
    tone: 'info',
    title: `You have ${next14.length} upcoming appointment${next14.length === 1 ? '' : 's'}`,
    message: next14.length
      ? `Next visit: ${next14[0].petName} on ${next14[0].date} at ${next14[0].time}.`
      : 'Book a checkup whenever your pet needs one.',
    link: '/book-appointment',
  });

  res.json(notifications);
});
