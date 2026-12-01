require('dotenv').config();
const fs = require('fs');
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
const ENV_PORT = Number(process.env.PORT) > 0 ? Number(process.env.PORT) : null;

// Antivirus firewalls on some Windows machines refuse to let Node listen on
// common ports. Try the requested port first, then fall back to the next free one.
const CANDIDATE_PORTS = [
  ...new Set(
    [ENV_PORT, 5000, 5001, 5121, 8000, 8081, 3001, 5500, 7000, 9000, 9200].filter(Boolean)
  ),
];

// The client reads this file so its dev proxy follows the port we actually bound.
const PORT_FILE = path.join(__dirname, '..', '.pethub-port');

const writePortFile = (port) => {
  try {
    fs.writeFileSync(PORT_FILE, JSON.stringify({ port, pid: process.pid }), 'utf8');
  } catch (error) {
    console.warn('⚠️  Could not write .pethub-port:', error.message);
  }
};

const removePortFile = () => {
  try {
    const current = JSON.parse(fs.readFileSync(PORT_FILE, 'utf8'));
    if (current.pid === process.pid) fs.unlinkSync(PORT_FILE);
  } catch {
    /* nothing to clean up */
  }
};
process.on('exit', removePortFile);
['SIGINT', 'SIGTERM'].forEach((signal) =>
  process.on(signal, () => {
    removePortFile();
    process.exit(0);
  })
);

const start = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'pethub-local-development-secret';
      console.warn('⚠️  JWT_SECRET not set - using a development secret. Set it in server/.env.');
    }

    await connectDB();
    await seedIfEmpty();

    const listen = (port) =>
      new Promise((resolve, reject) => {
        const server = app.listen(port, '127.0.0.1', () => resolve(server));
        server.on('error', (error) => {
          server.close();
          reject(error);
        });
      });

    let server = null;
    let usedPort = null;

    for (const port of CANDIDATE_PORTS) {
      try {
        server = await listen(port);
        usedPort = port;
        break;
      } catch (error) {
        if (error.code === 'EACCES' || error.code === 'EADDRINUSE') {
          console.warn(`⚠️  Port ${port} unavailable (${error.code}); trying the next port...`);
          continue;
        }
        throw error;
      }
    }

    if (!server) {
      throw new Error(
        `None of these ports could be opened: ${CANDIDATE_PORTS.join(', ')}. ` +
          'Free one of them or set PORT in server/.env.'
      );
    }

    writePortFile(usedPort);
    console.log(`🐾 PetHub API running at http://localhost:${usedPort}/api`);
    if (usedPort !== (ENV_PORT || 5000)) {
      console.log(`   (default port ${ENV_PORT || 5000} was blocked, so ${usedPort} is used instead)`);
    }
    server.on('error', (error) => console.error('❌ Server error:', error.message));
  } catch (error) {
    console.error('❌ Failed to start PetHub API:', error.message);
    process.exit(1);
  }
};

start();

module.exports = app;
