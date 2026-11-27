/**
 * Unified Login Page Controller - Two Sides of a Coin
 * Smoothly toggles between User Login and Admin Login (+ Admin Registration).
 * Supports direct URL mode query parameter: ?mode=admin
 * Zero-emoji compliant.
 */

document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  if (token) {
    window.location.href = '/dashboard.html';
    return;
  }

  // Coin Flip Switch
  const toggleModeBtn = document.getElementById('toggle-mode-btn');
  const userSide = document.getElementById('user-side');
  const adminSide = document.getElementById('admin-side');
  const banner = document.getElementById('login-banner');

  // User Form
  const userLoginForm = document.getElementById('user-login-form');
  const userEmailInput = document.getElementById('user-email');
  const userPasswordInput = document.getElementById('user-password');

  // Admin Forms & Sub-views
  const adminLoginForm = document.getElementById('admin-login-form');
  const adminUsernameInput = document.getElementById('admin-username');
  const adminPasswordInput = document.getElementById('admin-password');

  const adminRegisterSection = document.getElementById('admin-register-section');
  const adminRegisterForm = document.getElementById('admin-register-form');
  const adminRegUsername = document.getElementById('admin-reg-username');
  const adminRegPassword = document.getElementById('admin-reg-password');
  const adminRegSecret = document.getElementById('admin-reg-secret');
  const showAdminRegisterLink = document.getElementById('show-admin-register-link');
  const backToAdminLoginLink = document.getElementById('back-to-admin-login-link');

  let currentMode = 'user'; // 'user' | 'admin'

  function showMessage(text, type = 'danger') {
    banner.textContent = text;
    banner.className = `alert-banner ${type}`;
    banner.style.display = 'block';
  }

  function clearMessage() {
    banner.textContent = '';
    banner.style.display = 'none';
  }

  function setMode(mode) {
    currentMode = mode;
    clearMessage();

    if (mode === 'admin') {
      userSide.style.display = 'none';
      adminSide.style.display = 'block';
      toggleModeBtn.textContent = 'Switch to User Login';
      toggleModeBtn.setAttribute('aria-label', 'Switch to standard user login');
      // Default to admin login sub-view
      adminLoginForm.style.display = 'block';
      adminRegisterSection.style.display = 'none';
      adminUsernameInput.focus();
    } else {
      adminSide.style.display = 'none';
      userSide.style.display = 'block';
      toggleModeBtn.textContent = 'Switch to Admin Login';
      toggleModeBtn.setAttribute('aria-label', 'Switch to administrative login');
      userEmailInput.focus();
    }
  }

  // Handle Mode Toggle
  toggleModeBtn.addEventListener('click', () => {
    if (currentMode === 'user') {
      setMode('admin');
    } else {
      setMode('user');
    }
  });

  // Toggle Admin Register View
  if (showAdminRegisterLink) {
    showAdminRegisterLink.addEventListener('click', (e) => {
      e.preventDefault();
      clearMessage();
      adminLoginForm.style.display = 'none';
      adminRegisterSection.style.display = 'block';
      adminRegUsername.focus();
    });
  }

  if (backToAdminLoginLink) {
    backToAdminLoginLink.addEventListener('click', (e) => {
      e.preventDefault();
      clearMessage();
      adminRegisterSection.style.display = 'none';
      adminLoginForm.style.display = 'block';
      adminUsernameInput.focus();
    });
  }

  // 1. Submit User Login
  userLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage();
    const email = userEmailInput.value.trim();
    const password = userPasswordInput.value;

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        if (data.user) {
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        window.location.href = '/dashboard.html';
      } else {
        showMessage(data.error || 'Login failed. Please verify credentials.');
      }
    } catch (err) {
      showMessage('Network error. Unable to reach authentication server.');
    }
  });

  // 2. Submit Admin Login
  adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage();
    const username = adminUsernameInput.value.trim();
    const password = adminPasswordInput.value;

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (data.success) {
        if (data.token) {
          localStorage.setItem('admin_token', data.token);
          localStorage.setItem('token', data.token);
        }
        if (data.user) {
          localStorage.setItem('admin_user', JSON.stringify(data.user));
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        window.location.href = '/admin';
      } else {
        showMessage(data.error || 'Admin authentication failed.');
      }
    } catch (err) {
      showMessage('Network error. Unable to reach administrative endpoint.');
    }
  });

  // 3. Submit Admin Registration
  adminRegisterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessage();
    const username = adminRegUsername.value.trim();
    const password = adminRegPassword.value;
    const adminSecret = adminRegSecret.value.trim();

    try {
      const res = await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ username, password, adminSecret })
      });

      const data = await res.json();
      if (data.success) {
        showMessage('Admin registration complete. You can now sign in.', 'success');
        adminRegPassword.value = '';
        adminRegSecret.value = '';
        adminRegisterSection.style.display = 'none';
        adminLoginForm.style.display = 'block';
        adminUsernameInput.value = username;
        adminPasswordInput.focus();
      } else {
        showMessage(data.error || 'Admin registration failed.');
      }
    } catch (err) {
      showMessage('Network error while processing registration.');
    }
  });

  // Auto-flip if ?mode=admin is present in the URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('mode') === 'admin') {
    setMode('admin');
  } else {
    setMode('user');
  }
});
