// ── User credentials (in a real app, use a server-side check) ──
const USERS = [
  { username: 'admin',  password: 'spotify123', displayName: 'Admin' },
  { username: 'user',   password: 'music456',   displayName: 'Music Lover' },
];

// ── DOM refs ──
const form          = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const usernameError = document.getElementById('usernameError');
const passwordError = document.getElementById('passwordError');
const loginError    = document.getElementById('loginError');
const loginBtn      = document.getElementById('loginBtn');
const togglePwBtn   = document.getElementById('togglePassword');
const eyeIcon       = document.getElementById('eyeIcon');

// ── Redirect if already logged in ──
if (sessionStorage.getItem('sp_auth') === 'true') {
  window.location.href = 'dashboard.html';
}

// ── Password visibility toggle ──
togglePwBtn.addEventListener('click', () => {
  const isText = passwordInput.type === 'text';
  passwordInput.type = isText ? 'password' : 'text';
  eyeIcon.innerHTML = isText
    ? `<path d="M12 5C7 5 2.73 8.11 1 12.5 2.73 16.89 7 20 12 20s9.27-3.11 11-7.5C21.27 8.11 17 5 12 5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" fill="currentColor"/>`
    : `<path d="M12 7a5 5 0 0 1 5 5 4.9 4.9 0 0 1-.36 1.83L19.73 16A11.53 11.53 0 0 0 23 12c-1.73-4.39-6-7.5-11-7.5a11.06 11.06 0 0 0-3.9.7l2.1 2.1A4.9 4.9 0 0 1 12 7zm-10-.27 2.28 2.28A11.47 11.47 0 0 0 1 12c1.73 4.39 6 7.5 11 7.5a10.93 10.93 0 0 0 4.65-1.02L19.77 21 21 19.73 2.27 1 2 1.27zM12 17a5 5 0 0 1-5-5c0-.77.18-1.5.49-2.14l1.57 1.57A3 3 0 0 0 12 15a2.94 2.94 0 0 0 .57-.06l1.57 1.57A4.97 4.97 0 0 1 12 17z" fill="currentColor"/>`;
});

// ── Clear errors on input ──
usernameInput.addEventListener('input', () => { usernameError.textContent = ''; usernameInput.classList.remove('error-field'); hideLoginError(); });
passwordInput.addEventListener('input', () => { passwordError.textContent = ''; passwordInput.classList.remove('error-field'); hideLoginError(); });

// ── Form submit ──
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  let valid = true;
  const uVal = usernameInput.value.trim();
  const pVal = passwordInput.value;

  if (!uVal) {
    showFieldError(usernameInput, usernameError, 'Username is required.');
    valid = false;
  }
  if (!pVal) {
    showFieldError(passwordInput, passwordError, 'Password is required.');
    valid = false;
  }
  if (!valid) return;

  // Simulate async check
  loginBtn.disabled = true;
  loginBtn.classList.add('loading');

  await delay(800);

  const user = USERS.find(u => u.username === uVal && u.password === pVal);

  loginBtn.disabled = false;
  loginBtn.classList.remove('loading');

  if (user) {
    sessionStorage.setItem('sp_auth', 'true');
    sessionStorage.setItem('sp_user', JSON.stringify({ username: user.username, displayName: user.displayName }));
    loginBtn.classList.add('success');
    loginBtn.querySelector('.btn-text').textContent = '✓ Redirecting…';
    await delay(500);
    window.location.href = 'dashboard.html';
  } else {
    showLoginError('❌ Incorrect username or password. Please try again.');
    passwordInput.value = '';
    passwordInput.focus();
  }
});

// ── Helpers ──
function showFieldError(input, errEl, msg) {
  input.classList.add('error-field');
  errEl.textContent = msg;
}

function showLoginError(msg) {
  loginError.textContent = msg;
  loginError.classList.add('visible');
  loginError.classList.remove('visible');
  void loginError.offsetWidth; // reflow for animation
  loginError.classList.add('visible');
}

function hideLoginError() {
  loginError.classList.remove('visible');
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }
