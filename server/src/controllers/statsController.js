const User = require('../models/User');
const Pet = require('../models/Pet');
const AdoptionPet = require('../models/AdoptionPet');
const Appointment = require('../models/Appointment');
const Product = require('../models/Product');
const Blog = require('../models/Blog');
const Review = require('../models/Review');
const Contact = require('../models/Contact');
const Order = require('../models/Order');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/stats - live counts from MongoDB (no invented numbers)
exports.getStats = asyncHandler(async (req, res) => {
  const [
    users,
    petsListed,
    appointmentsCompleted,
    appointmentsTotal,
    adoptionAvailable,
    products,
    blogs,
    reviews,
    orders,
    unreadMessages,
    ratingAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    AdoptionPet.countDocuments(),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments(),
    AdoptionPet.countDocuments({ status: 'available' }),
    Product.countDocuments(),
    Blog.countDocuments(),
    Review.countDocuments({ approved: true }),
    Order.countDocuments(),
    Contact.countDocuments({ status: 'new' }),
    Review.aggregate([
      { $match: { approved: true } },
      { $group: { _id: null, avg: { $avg: '$rating' } } },
    ]),
  ]);

  const registeredPets = await Pet.countDocuments();

  res.json({
    users,
    petsListed,
    registeredPets,
    appointmentsCompleted,
    appointmentsTotal,
    adoptionAvailable,
    products,
    blogs,
    reviews,
    orders,
    unreadMessages,
    rating: ratingAgg.length ? Number(ratingAgg[0].avg.toFixed(1)) : 0,
  });
});
