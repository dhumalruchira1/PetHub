const Review = require('../models/Review');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/reviews
exports.getReviews = asyncHandler(async (req, res) => {
  const filter = { approved: true };
  let query = Review.find(filter).sort({ createdAt: -1 });
  if (req.query.limit) query = query.limit(Number(req.query.limit));
  const reviews = await query;

  const total = reviews.length;
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  res.json({ reviews, average: Number(average.toFixed(1)), total });
});

// POST /api/reviews (logged-in users only)
exports.submitReview = asyncHandler(async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();
  if (!rating || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Please choose a rating between 1 and 5 stars');
  }
  if (comment.length < 10) {
    res.status(400);
    throw new Error('Please write at least 10 characters about your experience');
  }

  const existing = await Review.findOne({ user: req.user._id });
  if (existing) {
    existing.rating = rating;
    existing.comment = comment;
    existing.name = req.user.name;
    existing.petName = req.body.petName || existing.petName;
    existing.approved = true;
    await existing.save();
    return res.json({ message: 'Your review has been updated', review: existing });
  }

  const review = await Review.create({
    user: req.user._id,
    name: req.user.name,
    petName: req.body.petName || '',
    rating,
    comment,
  });

  res.status(201).json({ message: 'Thank you for your review', review });
});

// GET /api/reviews/mine
exports.getMyReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ user: req.user._id });
  res.json(review || null);
});

// GET /api/reviews/admin/all
exports.getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(reviews);
});

// PUT /api/reviews/admin/:id
exports.updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  res.json(review);
});

// DELETE /api/reviews/:id (owner or admin)
exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You can only remove your own review');
  }
  await review.deleteOne();
  res.json({ message: 'Review removed' });
});
