const authTabs = document.querySelectorAll('.auth-tab');
const authForm = document.querySelector('#auth-form');
const authMessage = document.querySelector('#auth-message');
const gotoDashboardBtn = document.querySelector('#goto-dashboard');
let authMode = 'login';

const existingToken = localStorage.getItem('pulse-token');
if (existingToken) {
  window.location.replace('/dashboard.html');
}

const setAuthMode = (mode) => {
  authMode = mode;
  authTabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.authMode === mode));
  authForm.querySelector('button[type="submit"]').textContent =
    mode === 'login' ? 'Login' : 'Register';
  authMessage.textContent = '';
};

authTabs.forEach((tab) =>
  tab.addEventListener('click', () => setAuthMode(tab.dataset.authMode)),
);

if (gotoDashboardBtn) {
  gotoDashboardBtn.addEventListener('click', () => {
    if (localStorage.getItem('pulse-token')) {
      window.location.href = '/dashboard.html';
    } else {
      authMessage.textContent = 'Sign in first to view your dashboard.';
    }
  });
}

const fetchJson = async (endpoint, options = {}) => {
  const resp = await fetch(endpoint, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!resp.ok) {
    const error = await resp.json().catch(() => ({}));
    throw new Error(error.message || 'Request failed');
  }
  return resp.json();
};

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const username = document.querySelector('#auth-username').value.trim();
  const password = document.querySelector('#auth-password').value.trim();
  if (!username || !password) {
    authMessage.textContent = 'Fill in both fields.';
    return;
  }

  try {
    const payload = await fetchJson(`/auth/${authMode}`, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    localStorage.setItem('pulse-token', payload.token);
    authMessage.textContent = '';
    window.location.href = '/dashboard.html';
  } catch (error) {
    authMessage.textContent = error.message;
  }
});

setAuthMode('login');

