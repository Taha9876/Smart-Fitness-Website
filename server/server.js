const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Load from config.local.js if .env vars are missing
try {
  const cfg = require('./config.local');
  Object.keys(cfg).forEach(k => {
    if (!process.env[k] && cfg[k]) process.env[k] = cfg[k];
  });
} catch (e) {}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/health', require('./routes/health'));
app.use('/api/consultations', require('./routes/consultations'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/nutrition', require('./routes/nutrition'));

// Health check
app.get('/api/health-check', (req, res) => {
  res.json({ status: 'ok', message: 'HealthTrack API is running', timestamp: new Date().toISOString() });
});

// Bind to 0.0.0.0 so the API is accessible from Android emulator/device on the same network
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🏥 HealthTrack API running on http://0.0.0.0:${PORT}`);
});
