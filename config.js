const path = require('path');

module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'pulse-track-secret',
  DATA_FILE: path.join(__dirname, 'data', 'store.json'),
};

