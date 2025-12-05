const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config');
const {
  loadData,
  saveData,
  getUserByUsername,
  sanitizeUser,
  buildProgressSummary,
} = require('../lib/dataStore');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  const data = await loadData();
  if (getUserByUsername(data, username)) {
    return res.status(409).json({ message: 'Username already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: crypto.randomUUID(), username, passwordHash, activities: [], goals: [] };
  data.users.push(user);
  await saveData(data);

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  return res.status(201).json({
    token,
    user: sanitizeUser(user),
    activities: user.activities,
    goals: user.goals,
    progress: buildProgressSummary(user.activities),
  });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const data = await loadData();
  const user = getUserByUsername(data, username);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
  return res.json({
    token,
    user: sanitizeUser(user),
    activities: user.activities,
    goals: user.goals,
    progress: buildProgressSummary(user.activities),
  });
});

module.exports = router;

