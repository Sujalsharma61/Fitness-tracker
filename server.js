const express = require('express');
const cors = require('cors');
const path = require('path');
const { PORT } = require('./config');
const authRouter = require('./routes/auth');
const meRouter = require('./routes/me');
const activitiesRouter = require('./routes/activities');
const goalsRouter = require('./routes/goals');
const progressRouter = require('./routes/progress');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', app: 'PulseTrack' });
});

app.use('/auth', authRouter);
app.use('/me', meRouter);
app.use('/activities', activitiesRouter);
app.use('/goals', goalsRouter);
app.use('/progress', progressRouter);

app.listen(PORT, () => {
  console.log(`PulseTrack server running on http://localhost:${PORT}`);
});

