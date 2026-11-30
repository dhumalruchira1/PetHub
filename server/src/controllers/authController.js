const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const EMAIL_RE = /^\S+@\S+\.\S+$/;

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, city } = req.body;

  if (!name || !name.trim()) {
    res.status(400);
    throw new Error('Please enter your full name');
  }
  if (!email || !EMAIL_RE.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email address');
  }
  if (!password || password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password, phone: phone || '', city: city || '' });
  res.status(201).json({ token: generateToken(user._id), user: user.toSafeJSON() });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400);
    throw new Error('Please enter your email and password');
  }

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error('This account has been disabled. Please contact support.');
  }

  res.json({ token: generateToken(user._id), user: user.toSafeJSON() });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json(req.user.toSafeJSON());
});

// PUT /api/auth/profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const fields = ['name', 'phone', 'address', 'city', 'bio', 'avatar'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });
  if (!user.name || !user.name.trim()) {
    res.status(400);
    throw new Error('Name cannot be empty');
  }
  const saved = await user.save();
  res.json({ message: 'Profile updated successfully', user: saved.toSafeJSON() });
});

// PUT /api/auth/password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    res.status(400);
    throw new Error('New password must be at least 6 characters');
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword || ''))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

// POST /api/auth/forgot-password
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });

  // Do not reveal whether an account exists.
  const generic = {
    message: 'If an account exists for that email, a password reset link has been created.',
  };
  if (!user) return res.json(generic);

  const rawToken = crypto.randomBytes(24).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;
  // No email provider is configured for this project, so the link is returned for
  // the demo account holder instead of being emailed.
  res.json({ ...generic, resetUrl, deliveredByEmail: false });
});

// POST /api/auth/reset-password
exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password || password.length < 6) {
    res.status(400);
    throw new Error('A valid token and a password of at least 6 characters are required');
  }

  const hashed = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    res.status(400);
    throw new Error('This reset link is invalid or has expired');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ message: 'Password reset successful. You can now log in.' });
});
