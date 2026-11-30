const Contact = require('../models/Contact');
const asyncHandler = require('../middleware/asyncHandler');

// POST /api/contact
exports.createMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error('Name, email, subject and message are required');
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email address');
  }
  const saved = await Contact.create({ name, email, phone, subject, message });
  res.status(201).json({ message: 'Thank you! Your message has been received.', contact: saved });
});

// GET /api/contact (admin)
exports.getMessages = asyncHandler(async (req, res) => {
  const messages = await Contact.find().sort({ createdAt: -1 });
  res.json(messages);
});

// PUT /api/contact/:id (admin)
exports.updateMessage = asyncHandler(async (req, res) => {
  const message = await Contact.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  res.json(message);
});

// DELETE /api/contact/:id (admin)
exports.deleteMessage = asyncHandler(async (req, res) => {
  const message = await Contact.findByIdAndDelete(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  res.json({ message: 'Message deleted' });
});
