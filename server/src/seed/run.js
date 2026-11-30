require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedAll } = require('./seed');

(async () => {
  try {
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'pethub-local-development-secret';
    }
    await connectDB();
    await seedAll({ reset: true });
    await mongoose.disconnect();
    if (global.__PETHUB_MEMORY_DB__) await global.__PETHUB_MEMORY_DB__.stop();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
})();
