const fs = require('fs/promises');
const { DATA_FILE } = require('../config');

const loadData = async () => {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      const seed = { users: [] };
      await fs.writeFile(DATA_FILE, JSON.stringify(seed, null, 2));
      return seed;
    }
    throw err;
  }
};

const saveData = async (data) => fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));

const getUserByUsername = (data, username) =>
  data.users.find((user) => user.username.toLowerCase() === username.toLowerCase());

const getUserById = (data, userId) => data.users.find((user) => user.id === userId);

const sanitizeUser = (user) => ({
  id: user.id,
  username: user.username,
});

const buildProgressSummary = (activities = []) => {
  const totals = activities.reduce(
    (acc, item) => {
      acc.duration += Number(item.duration) || 0;
      acc.calories += Number(item.calories) || 0;
      acc.sessions += 1;
      return acc;
    },
    { duration: 0, calories: 0, sessions: 0 },
  );

  const weeklyMap = {};
  activities.forEach((activity) => {
    const day = new Date(activity.date || Date.now());
    const key = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
    weeklyMap[key] = (weeklyMap[key] || 0) + (Number(activity.duration) || 0);
  });

  return {
    totals,
    weeklyTrend: Object.entries(weeklyMap).map(([date, duration]) => ({ date, duration })),
  };
};

module.exports = {
  loadData,
  saveData,
  getUserByUsername,
  getUserById,
  sanitizeUser,
  buildProgressSummary,
};

