const express = require('express');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const {
  loadData,
  saveData,
  getUserById,
  buildProgressSummary,
} = require('../lib/dataStore');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.json({ activities: user.activities });
});

router.post('/', async (req, res) => {
  const { type, duration, calories, notes, date } = req.body;
  if (!type || !duration) {
    return res.status(400).json({ message: 'Activity type and duration are required' });
  }

  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const activity = {
    id: crypto.randomUUID(),
    type,
    duration: Number(duration),
    calories: Number(calories) || 0,
    notes: notes || '',
    date: date || new Date().toISOString(),
  };

  user.activities.unshift(activity);
  await saveData(data);
  return res.status(201).json({ activity, progress: buildProgressSummary(user.activities) });
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const index = user.activities.findIndex((activity) => activity.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Activity not found' });
  }

  user.activities.splice(index, 1);
  await saveData(data);
  return res.json({
    message: 'Activity deleted',
    progress: buildProgressSummary(user.activities),
  });
});

module.exports = router;

