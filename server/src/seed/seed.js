const User = require('../models/User');
const PetCategory = require('../models/PetCategory');
const Pet = require('../models/Pet');
const AdoptionPet = require('../models/AdoptionPet');
const AdoptionApplication = require('../models/AdoptionApplication');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Blog = require('../models/Blog');
const Review = require('../models/Review');
const Contact = require('../models/Contact');
const {
  categories,
  products,
  doctors,
  adoptionPets,
  blogs,
  demoUsers,
  reviews,
} = require('./data');

const dayOffset = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};
const isoDate = (days) => dayOffset(days).toISOString().slice(0, 10);

const clearAll = async () => {
  await Promise.all([
    User.deleteMany({}),
    PetCategory.deleteMany({}),
    Pet.deleteMany({}),
    AdoptionPet.deleteMany({}),
    AdoptionApplication.deleteMany({}),
    Doctor.deleteMany({}),
    Appointment.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Blog.deleteMany({}),
    Review.deleteMany({}),
    Contact.deleteMany({}),
  ]);
};

const seedAll = async ({ reset = false } = {}) => {
  if (reset) await clearAll();

  const admin = await User.create({
    name: 'PetHub Admin',
    email: 'admin@pethub.com',
    password: 'Admin@123',
    phone: '9000000000',
    city: 'Pune',
    role: 'admin',
  });

  const users = {};
  for (const demo of demoUsers) {
    users[demo.email] = await User.create(demo);
  }

  await PetCategory.insertMany(categories);
  await Product.insertMany(products);
  const doctorDocs = await Doctor.insertMany(doctors);
  const adoptionDocs = await AdoptionPet.insertMany(adoptionPets);
  const blogDocs = await Blog.insertMany(blogs);

  // Demo pets with health records
  const bruno = await Pet.create({
    owner: users['priya@example.com']._id,
    name: 'Bruno',
    species: 'dog',
    breed: 'Labrador Retriever',
    age: 3,
    gender: 'Male',
    weight: 28,
    color: 'Golden',
    image: '/images/dog.jpg',
    notes: 'Loves morning walks and peanut-butter treats. Slightly anxious during thunderstorms.',
    vaccinations: [
      { name: 'Rabies', givenOn: dayOffset(-300), nextDue: dayOffset(65), vet: 'Dr. Ananya Rao' },
      { name: 'DHPP Booster', givenOn: dayOffset(-310), nextDue: dayOffset(-5), vet: 'Dr. Ananya Rao' },
      { name: 'Leptospirosis', givenOn: dayOffset(-200), nextDue: dayOffset(150), vet: 'Dr. Vikram Deshmukh' },
    ],
    medications: [
      { name: 'Joint Care Supplement', dosage: '1 tablet', frequency: 'Once daily', startDate: dayOffset(-20), endDate: dayOffset(40), notes: 'Mix with evening meal' },
    ],
    records: [
      { date: dayOffset(-30), title: 'Annual health checkup', description: 'Weight 28 kg, healthy heart and lungs. Advised to continue joint supplement.', vet: 'Dr. Ananya Rao' },
      { date: dayOffset(-90), title: 'Ear infection treated', description: 'Mild otitis externa, cleaned and prescribed ear drops for 7 days.', vet: 'Dr. Meera Joshi' },
    ],
  });

  await Pet.create({
    owner: users['priya@example.com']._id,
    name: 'Milo',
    species: 'cat',
    breed: 'Indian Shorthair',
    age: 2,
    gender: 'Male',
    weight: 4.2,
    color: 'Ginger',
    image: '/images/cat.jpg',
    notes: 'Indoor cat, litter trained. Prefers wet food in the evening.',
    vaccinations: [
      { name: 'FVRCP Booster', givenOn: dayOffset(-210), nextDue: dayOffset(155), vet: 'Dr. Ananya Rao' },
    ],
    records: [
      { date: dayOffset(-45), title: 'Dental scaling', description: 'Mild tartar removed. Advised weekly teeth brushing.', vet: 'Dr. Vikram Deshmukh' },
    ],
  });

  await Pet.create({
    owner: users['rahul@example.com']._id,
    name: 'Coco',
    species: 'rabbit',
    breed: 'Dutch Rabbit',
    age: 1,
    gender: 'Female',
    weight: 2.1,
    color: 'Black and white',
    image: '/images/rabbit.jpg',
    notes: 'Free-roams the living room in the evening.',
    vaccinations: [],
  });

  // Demo appointment for Priya
  const appointment = await Appointment.create({
    user: users['priya@example.com']._id,
    doctor: doctorDocs[0]._id,
    petName: 'Bruno',
    petType: 'dog',
    date: isoDate(3),
    time: doctorDocs[0].slots[0],
    ownerName: users['priya@example.com'].name,
    ownerEmail: users['priya@example.com'].email,
    ownerPhone: users['priya@example.com'].phone,
    reason: 'Routine annual checkup and vaccination review',
    fee: doctorDocs[0].fee,
    status: 'confirmed',
  });

  await Appointment.create({
    user: users['priya@example.com']._id,
    doctor: doctorDocs[2]._id,
    petName: 'Milo',
    petType: 'cat',
    date: isoDate(-40),
    time: doctorDocs[2].slots[0],
    ownerName: users['priya@example.com'].name,
    ownerEmail: users['priya@example.com'].email,
    ownerPhone: users['priya@example.com'].phone,
    reason: 'Itchy skin on the belly',
    fee: doctorDocs[2].fee,
    status: 'completed',
  });

  // Demo order for Priya
  const orderProducts = await Product.find({ category: 'Dog Food' }).limit(2);
  if (orderProducts.length) {
    const items = orderProducts.map((p) => ({
      product: p._id,
      name: p.name,
      price: p.price,
      qty: 1,
      image: p.image,
    }));
    const itemsTotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    await Order.create({
      user: users['priya@example.com']._id,
      orderNumber: `PH${Date.now().toString().slice(-8)}01`,
      items,
      itemsTotal,
      shippingFee: 0,
      total: itemsTotal,
      shipping: {
        fullName: 'Priya Sharma',
        phone: '9876543210',
        address: '12 Rose Villa, Kothrud',
        city: 'Pune',
        pincode: '411038',
      },
      paymentMethod: 'Cash on Delivery (Demo)',
      status: 'delivered',
    });
  }

  // Demo adoption application for Priya
  const luna = adoptionDocs.find((p) => p.name === 'Luna');
  if (luna) {
    await AdoptionApplication.create({
      user: users['priya@example.com']._id,
      pet: luna._id,
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '9876543210',
      city: 'Pune',
      address: '12 Rose Villa, Kothrud, Pune',
      homeType: 'Apartment',
      hasOtherPets: true,
      experience: 'Have a Labrador and a cat, both vaccinated and well cared for.',
      reason: 'Looking for a calm companion for our cat Milo and to give Luna a loving home.',
      status: 'pending',
    });
  }

  for (const review of reviews) {
    const user = users[review.email];
    if (!user) continue;
    await Review.create({
      user: user._id,
      name: user.name,
      petName: review.petName,
      rating: review.rating,
      comment: review.comment,
      approved: true,
    });
  }

  await Contact.create({
    name: 'Nikhil Kulkarni',
    email: 'nikhil@example.com',
    phone: '9898989898',
    subject: 'Boarding availability for a weekend',
    message: 'Hi PetHub team, do you offer weekend boarding for a 2-year-old beagle? Would like to know the pricing and vaccination requirements.',
  });

  console.log('🌱 Seeded PetHub data');
  console.log(`   Admin: admin@pethub.com / Admin@123`);
  console.log(`   Demo user: priya@example.com / User@123`);
  console.log(`   ${categories.length} categories, ${products.length} products, ${blogDocs.length} articles, ${adoptionDocs.length} adoption listings`);
  return { admin, appointment };
};

// Seeds only when the database has no users, so restarting never duplicates data.
const seedIfEmpty = async () => {
  const count = await User.countDocuments();
  if (count > 0) return false;
  await seedAll();
  return true;
};

module.exports = { seedAll, seedIfEmpty };
