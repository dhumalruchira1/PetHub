const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../middleware/asyncHandler');

const SHIPPING_FEE = 49;
const FREE_SHIPPING_OVER = 999;

// POST /api/orders
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, shipping, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }
  const required = ['fullName', 'phone', 'address', 'city', 'pincode'];
  const missing = required.filter((field) => !String(shipping?.[field] || '').trim());
  if (missing.length) {
    res.status(400);
    throw new Error(`Please fill in: ${missing.join(', ')}`);
  }
  if (!/^\d{5,6}$/.test(String(shipping.pincode))) {
    res.status(400);
    throw new Error('Please enter a valid 5 or 6 digit pincode');
  }

  const orderItems = [];
  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      res.status(400);
      throw new Error('One of the products in your cart is no longer available');
    }
    const qty = Math.max(1, Number(item.qty) || 1);
    if (product.stock < qty) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) of ${product.name} left in stock`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      qty,
      image: product.image,
    });
  }

  const itemsTotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = itemsTotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;

  const order = await Order.create({
    user: req.user._id,
    orderNumber: `PH${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`,
    items: orderItems,
    itemsTotal,
    shippingFee,
    total: itemsTotal + shippingFee,
    shipping,
    paymentMethod: paymentMethod || 'Cash on Delivery (Demo)',
  });

  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty } })
    )
  );

  res.status(201).json(order);
});

// GET /api/orders/mine
exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders/:id
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (String(order.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You can only view your own orders');
  }
  res.json(order);
});

// ---- Admin ----
exports.getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
    res.status(400);
    throw new Error('Invalid order status');
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  res.json(order);
});

exports.deleteOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndDelete(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  res.json({ message: 'Order deleted' });
});
