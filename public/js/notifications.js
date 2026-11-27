/**
 * Per-Habit Reminder & Notification Engine
 * In-App Dismissible Alert Banner + Browser Native Desktop Notifications
 * Evaluates individual habit reminder_time values on a 15-second interval.
 */

(function () {
  const CHECK_INTERVAL_MS = 15 * 1000; // 15 seconds
  let alertBannerEl = null;

  // Initialize Notification Banner Container
  function initBannerContainer() {
    alertBannerEl = document.getElementById('deadline-alert-banner');
    if (!alertBannerEl) {
      alertBannerEl = document.createElement('div');
      alertBannerEl.id = 'deadline-alert-banner';
      alertBannerEl.className = 'deadline-alert-banner';
      alertBannerEl.style.display = 'none';

      const container = document.querySelector('.container') || document.body;
      const header = container.querySelector('.header');
      if (header && header.nextSibling) {
        container.insertBefore(alertBannerEl, header.nextSibling);
      } else {
        container.prepend(alertBannerEl);
      }
    }
  }

  // Get current local time as HH:MM
  function getCurrentHHMM() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  // Get current local date as YYYY-MM-DD
  function getTodayDateStr() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Fetch or retrieve loaded habits and evaluate per-habit reminder_time
  async function checkPerHabitReminders() {
    let habits = [];
    if (typeof window.getLoadedHabits === 'function') {
      habits = window.getLoadedHabits() || [];
    } else if (Array.isArray(window.cachedHabits) && window.cachedHabits.length > 0) {
      habits = window.cachedHabits;
    } else {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const today = getTodayDateStr();
        const res = await fetch(`/api/habits?date=${today}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const data = await res.json();
        habits = data.habits || (Array.isArray(data) ? data : []);
      } catch (err) {
        console.warn('[NOTIFICATIONS] Error checking habits:', err);
        return;
      }
    }

    if (!Array.isArray(habits)) return;

    const currentTime = getCurrentHHMM();
    const todayStr = getTodayDateStr();

    // Loop through all habits that are not yet checked in today and have a non-empty reminder_time
    const dueReminderHabits = habits.filter(h => {
      if (h.is_archived) return false;
      const isCompleted = Boolean(h.is_completed_today || h.completed_today || h.today_completed);
      if (isCompleted) return false;
      if (!h.reminder_time || typeof h.reminder_time !== 'string' || !h.reminder_time.trim()) {
        return false;
      }
      return currentTime >= h.reminder_time.trim();
    });

    if (dueReminderHabits.length > 0) {
      renderInAppBanner(dueReminderHabits);
      fireDesktopNotifications(dueReminderHabits, todayStr);
    } else {
      // Automatically clear the banner once all due habits are checked in
      clearInAppBanner();
    }
  }

  // Render Warm Brown In-App Alert Banner listing overdue habit(s) by name
  function renderInAppBanner(dueHabits) {
    if (!alertBannerEl) initBannerContainer();

    const count = dueHabits.length;
    const names = dueHabits.map(h => escapeHtml(h.title || h.name)).join(', ');

    alertBannerEl.innerHTML = `
      <div class="deadline-banner-inner">
        <div class="deadline-banner-content">
          <strong class="deadline-badge">[HABIT REMINDER]</strong>
          <span class="deadline-message">
            <strong>${count} habit${count > 1 ? 's' : ''}</strong> scheduled for reminder: <strong>${names}</strong>. Check in to keep your streak alive!
          </span>
        </div>
        <div class="deadline-banner-actions">
          <button type="button" id="dismiss-deadline-banner" class="btn btn-sm btn-secondary" style="font-size: 0.72rem; padding: 3px 8px;">Dismiss</button>
        </div>
      </div>
    `;
    alertBannerEl.style.display = 'block';

    const dismissBtn = document.getElementById('dismiss-deadline-banner');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        alertBannerEl.style.display = 'none';
      });
    }
  }

  // Clear in-app banner
  function clearInAppBanner() {
    if (alertBannerEl) {
      alertBannerEl.style.display = 'none';
      alertBannerEl.innerHTML = '';
    }
  }

  // Fire Native Desktop Notification (deduplicated per habit_id and date in sessionStorage)
  function fireDesktopNotifications(dueHabits, todayStr) {
    if (!('Notification' in window)) return;

    dueHabits.forEach(habit => {
      const habitId = habit.id;
      const reminderTime = habit.reminder_time;
      const sessionKey = `habit_notified_${habitId}_${todayStr}`;

      if (sessionStorage.getItem(sessionKey) === 'true') {
        return;
      }

      const title = `Habit Reminder: ${habit.title || habit.name}`;
      const body = `Scheduled for ${reminderTime} — check in to keep your streak alive!`;

      if (Notification.permission === 'granted') {
        sendDesktopNotification(title, body, habitId);
        sessionStorage.setItem(sessionKey, 'true');
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            sendDesktopNotification(title, body, habitId);
            sessionStorage.setItem(sessionKey, 'true');
          }
        });
      }
    });
  }

  function sendDesktopNotification(title, body, habitId) {
    try {
      const notification = new Notification(title, {
        body: body,
        icon: '/favicon.ico',
        tag: `habit-reminder-${habitId}`
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (e) {
      console.warn('[NOTIFICATIONS] Browser notification error:', e);
    }
  }

  // Reset notification tracking when user updates or edits that habit's reminder time
  function resetHabitNotification(habitId) {
    const todayStr = getTodayDateStr();
    sessionStorage.removeItem(`habit_notified_${habitId}_${todayStr}`);
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith(`habit_notified_${habitId}_`)) {
        sessionStorage.removeItem(key);
      }
    }
  }

  // Manual Trigger: Desktop Alerts / Test Notification button
  async function triggerManualTest() {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          alert('Notification permission was not granted. Please allow notifications in your browser settings.');
          return;
        }
      } else if (Notification.permission === 'denied') {
        alert('Notification permission is blocked. Please enable notifications for this site in your browser.');
      }
    }

    const currentTime = getCurrentHHMM();
    const testTitle = 'Habit Reminder: Sample Daily Habit';
    const testBody = `Scheduled for ${currentTime} — check in to keep your streak alive!`;

    if (Notification.permission === 'granted') {
      sendDesktopNotification(testTitle, testBody, 'test');
    }

    renderInAppBanner([{ id: 'test', title: 'Sample Daily Habit', reminder_time: currentTime }]);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Initialize and run per-habit scheduler
  document.addEventListener('DOMContentLoaded', () => {
    initBannerContainer();
    checkPerHabitReminders();
    setInterval(checkPerHabitReminders, CHECK_INTERVAL_MS);

    const testBtn = document.getElementById('btn-test-notification');
    if (testBtn) {
      testBtn.addEventListener('click', (e) => {
        e.preventDefault();
        triggerManualTest();
      });
    }
  });

  // Expose global interface for triggers and state resets
  window.habitNotifications = {
    triggerTest: triggerManualTest,
    checkNow: checkPerHabitReminders,
    resetHabitNotification: resetHabitNotification
  };
})();
