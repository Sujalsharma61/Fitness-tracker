const express = require('express');
const auth = require('../middleware/auth');
const {
  loadData,
  getUserById,
  sanitizeUser,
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
  return res.json({
    user: sanitizeUser(user),
    activities: user.activities,
    goals: user.goals,
    progress: buildProgressSummary(user.activities),
  });
});

module.exports = router;

