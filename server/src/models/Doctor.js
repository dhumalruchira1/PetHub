const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    specialization: { type: String, required: true },
    qualification: { type: String, default: '' },
    image: { type: String, default: '' },
    experience: { type: Number, default: 1 },
    fee: { type: Number, default: 500 },
    bio: { type: String, default: '' },
    availableDays: [{ type: String }],
    slots: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
