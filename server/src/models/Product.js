const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'] },
    category: {
      type: String,
      required: true,
      enum: [
        'Dog Food',
        'Cat Food',
        'Bird Food',
        'Rabbit Food',
        'Pet Toys',
        'Pet Accessories',
        'Grooming Products',
      ],
    },
    price: { type: Number, required: true, min: [0, 'Price cannot be negative'] },
    oldPrice: { type: Number, default: 0 },
    image: { type: String, default: '' },
    description: { type: String, default: '' },
    brand: { type: String, default: 'PetHub' },
    stock: { type: Number, default: 20, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
