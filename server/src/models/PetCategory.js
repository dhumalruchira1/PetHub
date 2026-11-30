const mongoose = require('mongoose');

const sectionSchema = new mongoose.Schema(
  { title: { type: String, required: true }, text: { type: String, required: true } },
  { _id: false }
);

const categorySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    emoji: { type: String, default: '🐾' },
    image: { type: String, default: '' },
    tagline: { type: String, default: '' },
    introduction: { type: String, default: '' },
    lifespan: { type: String, default: '' },
    sizeRange: { type: String, default: '' },
    breeds: [{ name: String, description: String }],
    food: [sectionSchema],
    health: [sectionSchema],
    grooming: [sectionSchema],
    care: [sectionSchema],
    relatedServices: [{ type: String }],
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PetCategory', categorySchema);
