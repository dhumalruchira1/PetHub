require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const connectDB = require('./config/db');
const seedIfEmpty = require('./seed/seed').seedIfEmpty;
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Uploaded images
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', app: 'PetHub API', time: new Date().toISOString() })
);

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/pets', require('./routes/petRoutes'));
app.use('/api/adoption', require('./routes/adoptionRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

app.use(notFound);
app.use(errorHandler);

// Some shells export PORT=0; only accept a real positive port.
const PORT = Number(process.env.PORT) > 0 ? Number(process.env.PORT) : 5000;

const start = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'pethub-local-development-secret';
      console.warn('⚠️  JWT_SECRET not set - using a development secret. Set it in server/.env.');
    }

    await connectDB();
    await seedIfEmpty();

    // Windows can reject a port that was recently released; retry briefly.
    const listen = (attempt = 1) =>
      new Promise((resolve, reject) => {
        const server = app.listen(PORT, '127.0.0.1', () => resolve(server));
        server.on('error', (error) => {
          const retryable = error.code === 'EACCES' || error.code === 'EADDRINUSE';
          if (retryable && attempt < 6) {
            console.warn(`⚠️  Port ${PORT} not ready (${error.code}); retrying in 2s...`);
            setTimeout(() => {
              listen(attempt + 1).then(resolve, reject);
            }, 2000);
          } else if (retryable) {
            reject(
              new Error(
                `Port ${PORT} is already in use. Stop the other process or change PORT in server/.env and the proxy in client/vite.config.js.`
              )
            );
          } else {
            reject(error);
          }
        });
      });

    const server = await listen();
    console.log(`🐾 PetHub API running at http://localhost:${PORT}/api`);
    server.on('error', (error) => console.error('❌ Server error:', error.message));
  } catch (error) {
    console.error('❌ Failed to start PetHub API:', error.message);
    process.exit(1);
  }
};

start();

module.exports = app;
