const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'] },
    slug: { type: String, required: true, unique: true, lowercase: true },
    category: {
      type: String,
      default: 'Pet Health Tips',
      enum: [
        'Pet Health Tips',
        'Pet Grooming Tips',
        'Pet Nutrition',
        'Dog Care',
        'Cat Care',
        'Bird Care',
        'Rabbit Care',
      ],
    },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    image: { type: String, default: '' },
    author: { type: String, default: 'PetHub Team' },
    readTime: { type: String, default: '4 min read' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Blog', blogSchema);
