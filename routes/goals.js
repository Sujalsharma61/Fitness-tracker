const express = require('express');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const { loadData, saveData, getUserById } = require('../lib/dataStore');

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.json({ goals: user.goals });
});

router.post('/', async (req, res) => {
  const { title, targetMetric, targetValue, deadline } = req.body;
  if (!title || !targetMetric) {
    return res.status(400).json({ message: 'Goal title and metric are required' });
  }

  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const goal = {
    id: crypto.randomUUID(),
    title,
    targetMetric,
    targetValue: Number(targetValue) || 0,
    deadline: deadline || null,
    completed: false,
    createdOn: new Date().toISOString(),
    completedOn: null,
  };

  user.goals.push(goal);
  await saveData(data);
  return res.status(201).json({ goal });
});

router.patch('/:id/complete', async (req, res) => {
  const { id } = req.params;
  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const goal = user.goals.find((g) => g.id === id);
  if (!goal) {
    return res.status(404).json({ message: 'Goal not found' });
  }

  goal.completed = true;
  goal.completedOn = new Date().toISOString();
  await saveData(data);
  return res.json({ goal });
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const data = await loadData();
  const user = getUserById(data, req.userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const index = user.goals.findIndex((goal) => goal.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Goal not found' });
  }

  user.goals.splice(index, 1);
  await saveData(data);
  return res.json({ message: 'Goal deleted' });
});

module.exports = router;

