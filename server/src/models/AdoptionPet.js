const mongoose = require('mongoose');

const adoptionPetSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Pet name is required'] },
    species: { type: String, required: true, lowercase: true, trim: true },
    breed: { type: String, default: '' },
    age: { type: String, default: '1 year' },
    gender: { type: String, enum: ['Male', 'Female', 'Unknown'], default: 'Unknown' },
    location: { type: String, required: [true, 'Location is required'] },
    description: { type: String, required: [true, 'Description is required'] },
    image: { type: String, default: '' },
    vaccinated: { type: Boolean, default: true },
    neutered: { type: Boolean, default: false },
    healthNotes: { type: String, default: '' },
    fee: { type: Number, default: 0 },
    status: { type: String, enum: ['available', 'pending', 'adopted'], default: 'available' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdoptionPet', adoptionPetSchema);
