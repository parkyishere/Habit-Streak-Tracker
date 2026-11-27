/**
 * Admin Authentication Client Controller
 * Standard Sign In and Admin Registration workflows with zero attempt restrictions.
 * Zero-emoji compliant.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Tabs
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');

  // Forms
  const loginForm = document.getElementById('admin-login-form');
  const registerForm = document.getElementById('admin-register-form');
  const authTitle = document.getElementById('auth-title');
  const authSubtitle = document.getElementById('auth-subtitle');

  // Inputs
  const loginUsername = document.getElementById('username');
  const loginPassword = document.getElementById('password');
  const regUsername = document.getElementById('reg-username');
  const regPassword = document.getElementById('reg-password');
  const regSecret = document.getElementById('reg-secret');

  // Buttons & Banners
  const loginSubmitBtn = document.getElementById('login-submit-btn');
  const registerSubmitBtn = document.getElementById('register-submit-btn');
  const statusBanner = document.getElementById('status-banner');

  function showBanner(message, type = 'danger') {
    statusBanner.textContent = message;
    statusBanner.className = `alert-banner ${type}`;
    statusBanner.style.display = 'block';
  }

  function clearBanner() {
    statusBanner.textContent = '';
    statusBanner.style.display = 'none';
  }

  // Switch to Login Tab
  function switchToLogin(prefillUsername = '') {
    tabLogin.classList.add('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabRegister.classList.remove('active');
    tabRegister.setAttribute('aria-selected', 'false');

    loginForm.style.display = 'block';
    registerForm.style.display = 'none';

    authTitle.textContent = 'Admin Console';
    authSubtitle.textContent = 'Restricted system management and telemetry.';

    if (prefillUsername) {
      loginUsername.value = prefillUsername;
      loginPassword.value = '';
      loginPassword.focus();
    } else {
      loginUsername.focus();
    }
  }

  // Switch to Register Tab
  function switchToRegister() {
    tabRegister.classList.add('active');
    tabRegister.setAttribute('aria-selected', 'true');
    tabLogin.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'false');

    registerForm.style.display = 'block';
    loginForm.style.display = 'none';

    authTitle.textContent = 'Register Admin';
    authSubtitle.textContent = 'Requires valid server administrator registration key.';
    regUsername.focus();
  }

  tabLogin.addEventListener('click', () => {
    clearBanner();
    switchToLogin();
  });

  tabRegister.addEventListener('click', () => {
    clearBanner();
    switchToRegister();
  });

  // Handle Admin Sign In
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearBanner();

    const username = loginUsername.value.trim();
    const password = loginPassword.value;

    if (!username || !password) {
      showBanner('[ERROR] Username and password are required', 'danger');
      return;
    }

    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = 'Authenticating...';

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        showBanner(data.error || '[ERROR] Invalid credentials', 'danger');
        loginSubmitBtn.disabled = false;
        loginSubmitBtn.textContent = 'Authenticate as Admin';
        return;
      }

      if (data.token) {
        localStorage.setItem('admin_token', data.token);
      }
      if (data.user) {
        localStorage.setItem('admin_user', JSON.stringify(data.user));
      }

      window.location.href = '/admin';
    } catch (err) {
      showBanner('[ERROR] Network error: ' + err.message, 'danger');
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = 'Authenticate as Admin';
    }
  });

  // Handle Admin Registration
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearBanner();

    const username = regUsername.value.trim();
    const password = regPassword.value;
    const adminSecret = regSecret.value;

    if (!username) {
      showBanner('[ERROR] Username is required', 'danger');
      return;
    }

    if (!password || password.length < 6) {
      showBanner('[ERROR] Password must be at least 6 characters long', 'danger');
      return;
    }

    if (!adminSecret) {
      showBanner('[ERROR] Admin secret key is required', 'danger');
      return;
    }

    registerSubmitBtn.disabled = true;
    registerSubmitBtn.textContent = 'Registering Admin...';

    try {
      const res = await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, adminSecret })
      });

      const data = await res.json();

      registerSubmitBtn.disabled = false;
      registerSubmitBtn.textContent = 'Create Admin Account';

      if (res.status === 201 && data.success) {
        regPassword.value = '';
        regSecret.value = '';

        switchToLogin(username);
        showBanner('[SUCCESS] Admin account created. You can now sign in.', 'success');
      } else {
        showBanner(data.error || '[ERROR] Registration failed', 'danger');
      }
    } catch (err) {
      registerSubmitBtn.disabled = false;
      registerSubmitBtn.textContent = 'Create Admin Account';
      showBanner('[ERROR] Network error: ' + err.message, 'danger');
    }
  });
});
