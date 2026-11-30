const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');

exports.getProducts = asyncHandler(async (req, res) => {
  const { category, search, sort, featured } = req.query;
  const filter = {};
  if (category && category !== 'all') filter.category = category;
  if (featured === 'true') filter.featured = true;
  if (search) {
    filter.$or = [{ name: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
  }

  const sortMap = {
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
  };

  const products = await Product.find(filter).sort(sortMap[sort] || { createdAt: -1 });
  res.json(products);
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json(product);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json(product);
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  res.json({ message: 'Product deleted' });
});
