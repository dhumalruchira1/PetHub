const Pet = require('../models/Pet');
const asyncHandler = require('../middleware/asyncHandler');

const ownPet = async (id, userId) => {
  const pet = await Pet.findOne({ _id: id, owner: userId });
  if (!pet) {
    const error = new Error('Pet not found in your profile');
    error.statusCode = 404;
    throw error;
  }
  return pet;
};

const wrap = (fn) => asyncHandler(async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err.statusCode) res.status(err.statusCode);
    throw err;
  }
});

// GET /api/pets
exports.getMyPets = asyncHandler(async (req, res) => {
  const pets = await Pet.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(pets);
});

// POST /api/pets
exports.createPet = asyncHandler(async (req, res) => {
  const pet = await Pet.create({ ...req.body, owner: req.user._id });
  res.status(201).json(pet);
});

// PUT /api/pets/:id
exports.updatePet = wrap(async (req, res) => {
  const pet = await ownPet(req.params.id, req.user._id);
  const fields = ['name', 'species', 'breed', 'age', 'gender', 'weight', 'color', 'image', 'notes'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) pet[field] = req.body[field];
  });
  const saved = await pet.save();
  res.json(saved);
});

// DELETE /api/pets/:id
exports.deletePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!pet) {
    res.status(404);
    throw new Error('Pet not found in your profile');
  }
  res.json({ message: 'Pet removed' });
});

// POST /api/pets/:id/vaccinations
exports.addVaccination = wrap(async (req, res) => {
  const pet = await ownPet(req.params.id, req.user._id);
  if (!req.body.name) {
    res.status(400);
    throw new Error('Vaccine name is required');
  }
  pet.vaccinations.push(req.body);
  await pet.save();
  res.status(201).json(pet);
});

// DELETE /api/pets/:id/vaccinations/:vaccinationId
exports.deleteVaccination = asyncHandler(async (req, res) => {
  const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id });
  if (!pet) {
    res.status(404);
    throw new Error('Pet not found in your profile');
  }
  pet.vaccinations = pet.vaccinations.filter((v) => String(v._id) !== req.params.vaccinationId);
  await pet.save();
  res.json(pet);
});

// POST /api/pets/:id/medications
exports.addMedication = wrap(async (req, res) => {
  const pet = await ownPet(req.params.id, req.user._id);
  if (!req.body.name) {
    res.status(400);
    throw new Error('Medicine name is required');
  }
  pet.medications.push(req.body);
  await pet.save();
  res.status(201).json(pet);
});

// DELETE /api/pets/:id/medications/:medicationId
exports.deleteMedication = asyncHandler(async (req, res) => {
  const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id });
  if (!pet) {
    res.status(404);
    throw new Error('Pet not found in your profile');
  }
  pet.medications = pet.medications.filter((m) => String(m._id) !== req.params.medicationId);
  await pet.save();
  res.json(pet);
});

// POST /api/pets/:id/records
exports.addRecord = wrap(async (req, res) => {
  const pet = await ownPet(req.params.id, req.user._id);
  if (!req.body.title) {
    res.status(400);
    throw new Error('Record title is required');
  }
  pet.records.push(req.body);
  await pet.save();
  res.status(201).json(pet);
});

// DELETE /api/pets/:id/records/:recordId
exports.deleteRecord = asyncHandler(async (req, res) => {
  const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id });
  if (!pet) {
    res.status(404);
    throw new Error('Pet not found in your profile');
  }
  pet.records = pet.records.filter((r) => String(r._id) !== req.params.recordId);
  await pet.save();
  res.json(pet);
});
