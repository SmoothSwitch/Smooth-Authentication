require('dotenv').config();
const express = require('express');

const app = express();
app.use(express.json());


// Health check — Allen's monitoring needs this
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'auth-service',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Routes
app.use('/v1/auth', require('./src/routes/auth'));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Auth service running on port ${PORT}`);
});

module.exports = app;
