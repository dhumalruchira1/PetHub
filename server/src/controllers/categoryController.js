const PetCategory = require('../models/PetCategory');
const asyncHandler = require('../middleware/asyncHandler');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await PetCategory.find().sort({ order: 1, name: 1 });
  res.json(categories);
});

exports.getCategory = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
  const category = await PetCategory.findOne(query);
  if (!category) {
    res.status(404);
    throw new Error('Pet category not found');
  }
  res.json(category);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const category = await PetCategory.create(req.body);
  res.status(201).json(category);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await PetCategory.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    res.status(404);
    throw new Error('Pet category not found');
  }
  res.json(category);
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const category = await PetCategory.findByIdAndDelete(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Pet category not found');
  }
  res.json({ message: 'Pet category deleted' });
});
