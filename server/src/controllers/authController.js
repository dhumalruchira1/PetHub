const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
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

// GET /api/auth/config
// Tells the client which sign-in providers are available. The client id is public.
exports.googleConfig = (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  res.json({ googleEnabled: Boolean(clientId), googleClientId: clientId });
};

// POST /api/auth/google
// Body: { credential } - the ID token that Google Identity Services returns to the browser.
// Verifies the token with Google, then logs in the matching user or creates a new account.
exports.googleAuth = asyncHandler(async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    res.status(503);
    throw new Error('Google sign-in is not set up on the server. Add GOOGLE_CLIENT_ID to server/.env and restart.');
  }

  const { credential } = req.body;
  if (!credential) {
    res.status(400);
    throw new Error('Google did not send a sign-in token. Please try again.');
  }

  let payload;
  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch (error) {
    res.status(401);
    throw new Error('Google sign-in could not be verified. Please try again.');
  }

  if (!payload?.email || !payload.email_verified) {
    res.status(400);
    throw new Error('Your Google account email is not verified.');
  }

  const email = String(payload.email).toLowerCase();
  let user = await User.findOne({ email });
  let isNewUser = false;

  if (user) {
    if (!user.isActive) {
      res.status(403);
      throw new Error('This account has been disabled. Please contact support.');
    }
    // Link the Google account to the existing PetHub account.
    let changed = false;
    if (!user.googleId) {
      user.googleId = payload.sub;
      changed = true;
    }
    if (!user.avatar && payload.picture) {
      user.avatar = payload.picture;
      changed = true;
    }
    if (changed) await user.save({ validateBeforeSave: false });
  } else {
    isNewUser = true;
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      // Google users sign in with Google. A random password is stored so the
      // account cannot be entered with a password until one is set.
      password: crypto.randomBytes(24).toString('hex'),
      googleId: payload.sub,
      avatar: payload.picture || '',
    });
  }

  res.status(200).json({ token: generateToken(user._id), user: user.toSafeJSON(), isNewUser });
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
