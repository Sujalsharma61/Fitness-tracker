# PulseTrack

PulseTrack is a lightweight fitness tracker built with a vanilla JavaScript frontend, an Express.js backend, and JSON file persistence. It lets you log activities, set and complete goals, and visualize your progress through charts.

## Features
- Register/login with hashed passwords and JWT auth
- Log activities with type, duration, calories, notes, and date
- Delete any activity entry
- Create, complete, and delete goals
- Progress dashboard with weekly trend chart powered by Chart.js
- JSON-based datastore for easy inspection and backups

## Getting Started
```bash
npm install
npm run dev   # starts server on http://localhost:5000 with nodemon
```

Visit `http://localhost:5000/` for the authentication landing page. After logging in, you're redirected to `http://localhost:5000/dashboard.html`, which requires a valid token stored in `localStorage`.

### Demo Account
- Username: `demo`
- Password: `pulsetrack`

You can also register your own account from the landing page.

## API Overview
All authenticated routes require an `Authorization: Bearer <token>` header.

| Method | Route | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Obtain JWT token |
| GET | `/me` | Fetch profile, activities, goals, progress |
| GET/POST/DELETE | `/activities` | Manage activity log |
| GET/POST/DELETE | `/goals` | Manage goals |
| PATCH | `/goals/:id/complete` | Mark goal as completed |
| GET | `/progress/insights` | Retrieve summary + chart data |

Data is stored in `data/store.json`. Keep this file safe to preserve your history.

