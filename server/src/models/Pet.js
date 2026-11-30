const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    givenOn: { type: Date },
    nextDue: { type: Date },
    vet: { type: String, default: '' },
  },
  { timestamps: true }
);

const medicationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    dosage: { type: String, default: '' },
    frequency: { type: String, default: 'Once daily' },
    startDate: { type: Date },
    endDate: { type: Date },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

const recordSchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    vet: { type: String, default: '' },
  },
  { timestamps: true }
);

const petSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Pet name is required'], trim: true },
    species: { type: String, required: true, lowercase: true, trim: true },
    breed: { type: String, default: '' },
    age: { type: Number, default: 0, min: [0, 'Age cannot be negative'] },
    gender: { type: String, enum: ['Male', 'Female', 'Unknown'], default: 'Unknown' },
    weight: { type: Number, default: 0 },
    color: { type: String, default: '' },
    image: { type: String, default: '' },
    notes: { type: String, default: '' },
    vaccinations: [vaccinationSchema],
    medications: [medicationSchema],
    records: [recordSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Pet', petSchema);
