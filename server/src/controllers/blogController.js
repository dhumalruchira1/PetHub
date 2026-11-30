const Blog = require('../models/Blog');
const asyncHandler = require('../middleware/asyncHandler');

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

exports.getBlogs = asyncHandler(async (req, res) => {
  const { category, search, limit } = req.query;
  const filter = {};
  if (category && category !== 'all') filter.category = category;
  if (search) {
    filter.$or = [{ title: new RegExp(search, 'i') }, { excerpt: new RegExp(search, 'i') }];
  }
  let query = Blog.find(filter).sort({ createdAt: -1 });
  if (limit) query = query.limit(Number(limit));
  res.json(await query);
});

exports.getBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug });
  if (!blog) {
    res.status(404);
    throw new Error('Article not found');
  }
  res.json(blog);
});

exports.createBlog = asyncHandler(async (req, res) => {
  const slug = req.body.slug ? slugify(req.body.slug) : slugify(req.body.title || '');
  const blog = await Blog.create({ ...req.body, slug });
  res.status(201).json(blog);
});

exports.updateBlog = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (payload.title && !payload.slug) payload.slug = slugify(payload.title);
  if (payload.slug) payload.slug = slugify(payload.slug);
  const blog = await Blog.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!blog) {
    res.status(404);
    throw new Error('Article not found');
  }
  res.json(blog);
});

exports.deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) {
    res.status(404);
    throw new Error('Article not found');
  }
  res.json({ message: 'Article deleted' });
});
