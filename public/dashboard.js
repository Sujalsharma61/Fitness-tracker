const state = {
  token: localStorage.getItem('pulse-token'),
  user: null,
  activities: [],
  goals: [],
  progress: null,
  chart: null,
};

if (!state.token) {
  window.location.replace('/');
}

const qs = (selector) => document.querySelector(selector);
const activityForm = qs('#activity-form');
const goalForm = qs('#goal-form');
const activityList = qs('#activity-list');
const goalList = qs('#goal-list');
const trendCanvas = qs('#trend-chart');
const dateInputs = document.querySelectorAll('[data-calendar]');

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const calendar = document.createElement('div');
calendar.className = 'date-picker hidden';
document.body.appendChild(calendar);

let activeInput = null;
let viewDate = new Date();

const formatDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;

const positionCalendar = (input) => {
  const rect = input.getBoundingClientRect();
  calendar.style.top = `${window.scrollY + rect.bottom + 8}px`;
  calendar.style.left = `${window.scrollX + rect.left}px`;
};

const renderCalendar = () => {
  const firstDay = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
  const startDay = firstDay.getDay();
  const daysInMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0).getDate();
  let html = `
    <div class="date-picker__header">
      <button type="button" class="date-picker__nav" data-cal-nav="prev">‹</button>
      <div class="date-picker__title">${months[viewDate.getMonth()]} ${viewDate.getFullYear()}</div>
      <button type="button" class="date-picker__nav" data-cal-nav="next">›</button>
    </div>
    <div class="date-picker__grid">
      ${weekdays.map((day) => `<span class="date-picker__weekday">${day}</span>`).join('')}
  `;

  for (let i = 0; i < startDay; i += 1) {
    html += `<span class="date-picker__day date-picker__day--faded"></span>`;
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    html += `<button type="button" class="date-picker__day" data-cal-day="${day}">${day}</button>`;
  }

  html += '</div>';
  calendar.innerHTML = html;
};

const closeCalendar = () => {
  calendar.classList.add('hidden');
  activeInput = null;
};

const openCalendar = (input) => {
  activeInput = input;
  const baseDate = input.value ? new Date(input.value) : new Date();
  viewDate = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;
  viewDate.setDate(1);
  renderCalendar();
  positionCalendar(input);
  calendar.classList.remove('hidden');
};

calendar.addEventListener('click', (event) => {
  event.stopPropagation();
  const nav = event.target.dataset.calNav;
  if (nav === 'prev') {
    viewDate.setMonth(viewDate.getMonth() - 1);
    renderCalendar();
    return;
  }
  if (nav === 'next') {
    viewDate.setMonth(viewDate.getMonth() + 1);
    renderCalendar();
    return;
  }
  const day = event.target.dataset.calDay;
  if (day && activeInput) {
    const selected = new Date(viewDate);
    selected.setDate(Number(day));
    activeInput.value = formatDate(selected);
    closeCalendar();
  }
});

dateInputs.forEach((input) => {
  input.addEventListener('focus', () => openCalendar(input));
  input.addEventListener('click', () => openCalendar(input));
});

document.addEventListener('click', (event) => {
  if (
    !calendar.contains(event.target) &&
    !Array.from(dateInputs).some((input) => input === event.target)
  ) {
    closeCalendar();
  }
});

window.addEventListener('resize', () => {
  if (!calendar.classList.contains('hidden') && activeInput) {
    positionCalendar(activeInput);
  }
});

window.addEventListener(
  'scroll',
  () => {
    if (!calendar.classList.contains('hidden') && activeInput) {
      positionCalendar(activeInput);
    }
  },
  true,
);

const fetchJson = async (endpoint, options = {}) => {
  const resp = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    },
  });
  if (!resp.ok) {
    const error = await resp.json().catch(() => ({}));
    throw new Error(error.message || 'Request failed');
  }
  return resp.json();
};

const updateSummaryCards = (progress) => {
  const { totals } = progress || { totals: { sessions: 0, duration: 0, calories: 0 } };
  qs('#sessions-total').textContent = totals.sessions || 0;
  qs('#minutes-total').textContent = totals.duration || 0;
  qs('#calories-total').textContent = totals.calories || 0;
};

const renderActivities = () => {
  if (!state.activities.length) {
    activityList.innerHTML =
      '<li class="list-item"><p>No activities yet. Log your first session!</p></li>';
    return;
  }
  activityList.innerHTML = state.activities
    .map(
      (activity) => `
      <li class="list-item">
        <div>
          <strong>${activity.type}</strong>
          <p class="list-item__meta">
            ${activity.duration} min • ${activity.calories || 0} cal •
            ${new Date(activity.date).toLocaleDateString()}
          </p>
          ${activity.notes ? `<p>${activity.notes}</p>` : ''}
        </div>
        <div class="list-item__actions">
          <button class="danger-btn" data-delete-activity="${activity.id}">Delete activity</button>
        </div>
      </li>
    `,
    )
    .join('');
};

const renderGoals = () => {
  if (!state.goals.length) {
    goalList.innerHTML =
      '<li class="list-item"><p>No goals yet. Define what success looks like!</p></li>';
    return;
  }
  goalList.innerHTML = state.goals
    .map(
      (goal) => `
      <li class="list-item">
        <div>
          <strong>${goal.title}</strong>
          <p class="list-item__meta">
            Target: ${goal.targetValue || '—'} ${goal.targetMetric}
            ${goal.deadline ? `• deadline ${new Date(goal.deadline).toLocaleDateString()}` : ''}
          </p>
          ${
            goal.completed
              ? `<p class="goal-complete">Completed on ${new Date(goal.completedOn).toLocaleDateString()}</p>`
              : ''
          }
        </div>
        <div class="list-item__actions">
          ${
            goal.completed
              ? ''
              : `<button class="complete-btn" data-complete-goal="${goal.id}">Goal completed</button>`
          }
          <button class="danger-btn" data-delete-goal="${goal.id}">Delete goal</button>
        </div>
      </li>
    `,
    )
    .join('');
};

const syncChart = (progress) => {
  const trend = progress?.weeklyTrend || [];
  const labels = trend.map((item) => item.date);
  const values = trend.map((item) => item.duration);
  if (state.chart) {
    state.chart.data.labels = labels;
    state.chart.data.datasets[0].data = values;
    state.chart.update();
    return;
  }
  state.chart = new Chart(trendCanvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Minutes per day',
          data: values,
          borderColor: '#49e3a8',
          backgroundColor: 'rgba(73, 227, 168, 0.2)',
          tension: 0.35,
          fill: true,
        },
      ],
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: '#94a3b8' } },
        y: { ticks: { color: '#94a3b8' }, beginAtZero: true },
      },
    },
  });
};

const bootstrapDashboard = (payload) => {
  state.user = payload.user;
  state.activities = payload.activities || [];
  state.goals = payload.goals || [];
  state.progress = payload.progress;
  qs('#user-name').textContent = payload.user.username;
  updateSummaryCards(payload.progress);
  renderActivities();
  renderGoals();
  syncChart(payload.progress);
};

const loadProfile = async () => {
  try {
    const profile = await fetchJson('/me');
    bootstrapDashboard(profile);
  } catch (error) {
    state.token = '';
    localStorage.removeItem('pulse-token');
    window.location.replace('/');
  }
};

activityForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(activityForm);
  const payload = Object.fromEntries(formData.entries());
  try {
    const response = await fetchJson('/activities', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    state.activities = [response.activity, ...state.activities];
    state.progress = response.progress;
    renderActivities();
    updateSummaryCards(state.progress);
    syncChart(state.progress);
    activityForm.reset();
  } catch (error) {
    alert(error.message);
  }
});

goalForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const formData = new FormData(goalForm);
  const payload = Object.fromEntries(formData.entries());
  try {
    const response = await fetchJson('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    state.goals = [...state.goals, response.goal];
    renderGoals();
    goalForm.reset();
  } catch (error) {
    alert(error.message);
  }
});

activityList.addEventListener('click', async (event) => {
  const id = event.target.dataset.deleteActivity;
  if (!id) return;
  if (!confirm('Delete this activity?')) return;
  try {
    const response = await fetchJson(`/activities/${id}`, { method: 'DELETE' });
    state.activities = state.activities.filter((item) => item.id !== id);
    state.progress = response.progress;
    renderActivities();
    updateSummaryCards(state.progress);
    syncChart(state.progress);
  } catch (error) {
    alert(error.message);
  }
});

goalList.addEventListener('click', async (event) => {
  const deleteId = event.target.dataset.deleteGoal;
  const completeId = event.target.dataset.completeGoal;
  if (deleteId) {
    if (!confirm('Delete this goal?')) return;
    try {
      await fetchJson(`/goals/${deleteId}`, { method: 'DELETE' });
      state.goals = state.goals.filter((goal) => goal.id !== deleteId);
      renderGoals();
    } catch (error) {
      alert(error.message);
    }
  }
  if (completeId) {
    try {
      const { goal } = await fetchJson(`/goals/${completeId}/complete`, {
        method: 'PATCH',
      });
      state.goals = state.goals.map((item) => (item.id === goal.id ? goal : item));
      renderGoals();
    } catch (error) {
      alert(error.message);
    }
  }
});

qs('#refresh-insights').addEventListener('click', async () => {
  try {
    const progress = await fetchJson('/progress/insights');
    state.progress = progress;
    updateSummaryCards(progress);
    syncChart(progress);
  } catch (error) {
    alert(error.message);
  }
});

qs('#logout-btn').addEventListener('click', () => {
  state.token = '';
  localStorage.removeItem('pulse-token');
  window.location.replace('/');
});

qs('#sync-btn').addEventListener('click', () => {
  alert('Wearable sync coming soon. Stay tuned!');
});

loadProfile();
