const AdoptionPet = require('../models/AdoptionPet');
const AdoptionApplication = require('../models/AdoptionApplication');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/adoption
exports.getListings = asyncHandler(async (req, res) => {
  const { species, search, status, location } = req.query;
  const filter = {};
  if (status === 'all') {
    // Admin views every listing, including adopted pets.
  } else if (status) {
    filter.status = status;
  } else {
    filter.status = { $ne: 'adopted' };
  }
  if (species && species !== 'all') filter.species = species.toLowerCase();
  if (location && location !== 'all') filter.location = new RegExp(location, 'i');
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { breed: new RegExp(search, 'i') },
      { location: new RegExp(search, 'i') },
    ];
  }
  const pets = await AdoptionPet.find(filter).sort({ createdAt: -1 });
  res.json(pets);
});

// GET /api/adoption/:id
exports.getListing = asyncHandler(async (req, res) => {
  const pet = await AdoptionPet.findById(req.params.id);
  if (!pet) {
    res.status(404);
    throw new Error('Adoption listing not found');
  }
  res.json(pet);
});

// POST /api/adoption/:id/apply
exports.apply = asyncHandler(async (req, res) => {
  const pet = await AdoptionPet.findById(req.params.id);
  if (!pet) {
    res.status(404);
    throw new Error('Adoption listing not found');
  }
  if (pet.status === 'adopted') {
    res.status(400);
    throw new Error('This pet has already been adopted');
  }

  const existing = await AdoptionApplication.findOne({
    user: req.user._id,
    pet: pet._id,
    status: 'pending',
  });
  if (existing) {
    res.status(400);
    throw new Error('You already have a pending application for this pet');
  }

  const required = ['fullName', 'email', 'phone', 'city', 'address', 'reason'];
  const missing = required.filter((field) => !String(req.body[field] || '').trim());
  if (missing.length) {
    res.status(400);
    throw new Error(`Please fill in: ${missing.join(', ')}`);
  }

  const application = await AdoptionApplication.create({
    ...req.body,
    user: req.user._id,
    pet: pet._id,
  });

  res.status(201).json(application);
});

// GET /api/adoption/applications/mine
exports.getMyApplications = asyncHandler(async (req, res) => {
  const applications = await AdoptionApplication.find({ user: req.user._id })
    .populate('pet', 'name image species breed')
    .sort({ createdAt: -1 });
  res.json(applications);
});

// ---- Admin ----
exports.createListing = asyncHandler(async (req, res) => {
  const listing = await AdoptionPet.create(req.body);
  res.status(201).json(listing);
});

exports.updateListing = asyncHandler(async (req, res) => {
  const listing = await AdoptionPet.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!listing) {
    res.status(404);
    throw new Error('Adoption listing not found');
  }
  res.json(listing);
});

exports.deleteListing = asyncHandler(async (req, res) => {
  const listing = await AdoptionPet.findByIdAndDelete(req.params.id);
  if (!listing) {
    res.status(404);
    throw new Error('Adoption listing not found');
  }
  await AdoptionApplication.deleteMany({ pet: listing._id });
  res.json({ message: 'Adoption listing deleted' });
});

exports.getApplications = asyncHandler(async (req, res) => {
  const applications = await AdoptionApplication.find()
    .populate('pet', 'name image species breed')
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });
  res.json(applications);
});

exports.updateApplication = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  const application = await AdoptionApplication.findById(req.params.id);
  if (!application) {
    res.status(404);
    throw new Error('Application not found');
  }
  if (status) {
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      res.status(400);
      throw new Error('Invalid application status');
    }
    application.status = status;
    if (status === 'approved') {
      await AdoptionPet.findByIdAndUpdate(application.pet, { status: 'adopted' });
    }
    if (status === 'pending') {
      await AdoptionPet.findByIdAndUpdate(application.pet, { status: 'available' });
    }
  }
  if (adminNote !== undefined) application.adminNote = adminNote;
  await application.save();
  res.json(application);
});
