/**
 * Habit Streak Tracker - Shared Layout Component
 * Automatically injects consistent Header Navbar and Footer across all pages.
 * Zero emojis, clean typography, responsive and session-aware.
 */

(function () {
  function renderLayout() {
    const navbarMount = document.getElementById('app-navbar');
    const footerMount = document.getElementById('app-footer');

    // Determine current path/page
    const pathname = window.location.pathname.toLowerCase();
    const isAdminPage = pathname.includes('admin') && !pathname.includes('login');
    const isDashboard = pathname.endsWith('dashboard.html');

    // Retrieve authentication / session state
    let token = null;
    let user = null;
    try {
      token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (userStr) {
        user = JSON.parse(userStr);
      }
    } catch (e) {
      // Ignore JSON parse errors
    }

    // Check if user is admin (from stored user profile)
    const isAdmin = user && (user.role === 'admin' || user.role === 'superadmin');

    // 1. INJECT NAVBAR
    if (navbarMount) {
      let navRightHtml = '';

      if (isAdminPage) {
        // Admin portal navbar actions: Dashboard, About Us, Logout
        navRightHtml = `
          <a href="/dashboard.html" class="site-nav-link">Dashboard</a>
          <a href="/about.html" class="site-nav-link ${pathname.endsWith('about.html') ? 'active' : ''}">About Us</a>
          <button type="button" id="site-layout-logout-btn" class="site-nav-btn danger">Logout</button>
        `;
      } else if (isDashboard) {
        // Authenticated user dashboard: Dashboard, About Us, Admin Panel (if admin), Logout
        navRightHtml = `
          <a href="/dashboard.html" class="site-nav-link active">Dashboard</a>
          <a href="/about.html" class="site-nav-link ${pathname.endsWith('about.html') ? 'active' : ''}">About Us</a>
          ${isAdmin ? `<a href="/admin" id="site-admin-link" class="site-nav-link admin-pill">[ADMIN PANEL]</a>` : ''}
          <button type="button" id="site-layout-logout-btn" class="site-nav-btn danger">Logout</button>
        `;
      } else {
        // Public pages (index.html, login.html, register.html, about.html)
        if (token) {
          navRightHtml = `
            <a href="/" class="site-nav-link ${pathname === '/' || pathname.endsWith('index.html') ? 'active' : ''}">Home</a>
            <a href="/dashboard.html" class="site-nav-link">Dashboard</a>
            <a href="/about.html" class="site-nav-link ${pathname.endsWith('about.html') ? 'active' : ''}">About Us</a>
            ${isAdmin ? `<a href="/admin" class="site-nav-link admin-pill">[ADMIN PANEL]</a>` : ''}
            <button type="button" id="site-layout-logout-btn" class="site-nav-btn danger">Logout</button>
          `;
        } else {
          navRightHtml = `
            <a href="/" class="site-nav-link ${pathname === '/' || pathname.endsWith('index.html') ? 'active' : ''}">Home</a>
            <a href="/about.html" class="site-nav-link ${pathname.endsWith('about.html') ? 'active' : ''}">About Us</a>
            <a href="/login.html" class="site-nav-link ${pathname.endsWith('login.html') ? 'active' : ''}">Sign In</a>
            <a href="/register.html" class="site-nav-btn primary ${pathname.endsWith('register.html') ? 'active' : ''}">Register</a>
          `;
        }
      }

      navbarMount.innerHTML = `
        <header class="site-navbar">
          <div class="site-navbar-inner">
            <a href="/" class="site-brand">
              <span class="site-brand-name">Habit Streak Tracker</span>
            </a>
            <nav class="site-nav-actions" aria-label="Main Navigation">
              ${navRightHtml}
            </nav>
          </div>
        </header>
      `;

      // Wire up logout button if rendered
      const logoutBtn = document.getElementById('site-layout-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          if (isAdminPage) {
            fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }).finally(() => {
              window.location.href = '/login.html?mode=admin';
            });
          } else {
            window.location.href = '/login.html';
          }
        });
      }
    }

    // 2. INJECT FOOTER (Simple, no Admin Portal button)
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="site-footer-inner">
            <div class="site-footer-left">
              &copy; 2026 Habit Streak Tracker. All rights reserved.
            </div>
            <div class="site-footer-right">
              <a href="/" class="site-footer-link">Home</a>
              <span class="site-footer-sep">&bull;</span>
              <a href="/about.html" class="site-footer-link">About Us</a>
            </div>
          </div>
        </footer>
      `;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderLayout);
  } else {
    renderLayout();
  }
})();
