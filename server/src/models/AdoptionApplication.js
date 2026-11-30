const mongoose = require('mongoose');

const adoptionApplicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'AdoptionPet', required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    homeType: {
      type: String,
      enum: ['Apartment', 'Independent house', 'Farm / Rural', 'Other'],
      default: 'Apartment',
    },
    hasOtherPets: { type: Boolean, default: false },
    experience: { type: String, default: '' },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdoptionApplication', adoptionApplicationSchema);
