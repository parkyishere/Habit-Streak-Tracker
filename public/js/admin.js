/**
 * Admin Console Client-Side Application
 * Pure Vanilla JavaScript with zero external runtime dependencies.
 * Adheres strictly to the utilitarian no-emoji theme.
 */

document.addEventListener('DOMContentLoaded', () => {
  let currentAdminUser = null;
  let allUsersList = [];
  let allHabitsList = [];
  let currentKpiFilter = 'all-users'; // 'all-users' | 'suspended-users' | 'admin-users' | 'all-habits'
  let currentResetUserId = null;
  let inspectingUserId = null;

  // Cache DOM elements
  const adminUserPill = document.getElementById('admin-user-pill');
  const jvmStatusPill = document.getElementById('jvm-status-pill');
  const logoutBtn = document.getElementById('logout-btn');
  const refreshAllBtn = document.getElementById('refresh-all-btn');

  // KPI Filter Cards DOM
  const kpiCardTotalUsers = document.getElementById('kpi-card-total-users');
  const kpiCardSuspendedUsers = document.getElementById('kpi-card-suspended-users');
  const kpiCardAdmins = document.getElementById('kpi-card-admins');
  const kpiCardTotalHabits = document.getElementById('kpi-card-total-habits');

  // Stats Counters DOM
  const statTotalUsers = document.getElementById('stat-total-users');
  const statSuspendedUsers = document.getElementById('stat-suspended-users');
  const statAdmins = document.getElementById('stat-admins');
  const statTotalHabits = document.getElementById('stat-total-habits');

  // Main Section & Tables DOM
  const mainTableTitle = document.getElementById('main-table-title');
  const usersTableWrapper = document.getElementById('users-table-wrapper');
  const allHabitsTableWrapper = document.getElementById('all-habits-table-wrapper');
  const usersTableBody = document.getElementById('users-table-body');
  const allHabitsTableBody = document.getElementById('all-habits-table-body');
  const userFilterInput = document.getElementById('user-filter-input');
  const refreshUsersBtn = document.getElementById('refresh-users-btn');

  // Inspector DOM
  const habitInspectorSection = document.getElementById('habit-inspector-section');
  const inspectorUserTitle = document.getElementById('inspector-user-title');
  const inspectorHabitsContainer = document.getElementById('inspector-habits-container');
  const closeInspectorBtn = document.getElementById('close-inspector-btn');
  const inspectorEditUsername = document.getElementById('inspector-edit-username');
  const inspectorEditPassword = document.getElementById('inspector-edit-password');
  const inspectorEditRole = document.getElementById('inspector-edit-role');
  const inspectorEditStatus = document.getElementById('inspector-edit-status');
  const saveInspectorUserBtn = document.getElementById('save-inspector-user-btn');
  const inspectorUserMsg = document.getElementById('inspector-user-msg');

  // Reset Modal DOM
  const resetModal = document.getElementById('reset-password-modal');
  const modalTargetUsername = document.getElementById('modal-target-username');
  const modalTargetId = document.getElementById('modal-target-id');
  const modalNewPassword = document.getElementById('modal-new-password');
  const modalErrorBox = document.getElementById('modal-error-box');
  const closeModalX = document.getElementById('close-modal-x');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const savePasswordBtn = document.getElementById('save-password-btn');

  // Habit Edit Modal DOM
  const editHabitModal = document.getElementById('edit-habit-modal');
  const modalHabitId = document.getElementById('modal-habit-id');
  const modalHabitTitle = document.getElementById('modal-habit-title');
  const modalHabitCategory = document.getElementById('modal-habit-category');
  const modalHabitFrequency = document.getElementById('modal-habit-frequency');
  const modalHabitTarget = document.getElementById('modal-habit-target');
  const modalHabitErrorBox = document.getElementById('modal-habit-error-box');
  const closeHabitModalX = document.getElementById('close-habit-modal-x');
  const cancelHabitModalBtn = document.getElementById('cancel-habit-modal-btn');
  const saveHabitBtn = document.getElementById('save-habit-btn');

  // Backups DOM
  const exportBackupBtn = document.getElementById('export-backup-btn');
  const backupExportStatus = document.getElementById('backup-export-status');
  const restoreFileInput = document.getElementById('restore-file-input');
  const verifyRestoreBtn = document.getElementById('verify-restore-btn');
  const backupRestoreStatus = document.getElementById('backup-restore-status');

  // Audit DOM
  const auditUserSelect = document.getElementById('audit-user-select');
  const auditUserSearch = document.getElementById('audit-user-search');
  const refreshAuditBtn = document.getElementById('refresh-audit-btn');
  const specificUserAuditCard = document.getElementById('specific-user-audit-card');
  const specificAuditTitle = document.getElementById('specific-audit-title');
  const clearSpecificAuditBtn = document.getElementById('clear-specific-audit-btn');
  const specificUserProperties = document.getElementById('specific-user-properties');
  const auditLogsTableBody = document.getElementById('audit-logs-table-body');

  // Logs DOM
  const logOutputStream = document.getElementById('log-output-stream');
  const refreshLogsBtn = document.getElementById('refresh-logs-btn');
  const clearLogsBtn = document.getElementById('clear-logs-btn');

  // Helper for authenticated API calls
  async function adminFetch(url, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json'
    };
    const token = localStorage.getItem('admin_token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const mergedOptions = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...(options.headers || {})
      }
    };

    const res = await fetch(url, mergedOptions);
    if (res.status === 401 || res.status === 403) {
      window.location.href = '/login.html?mode=admin';
      return null;
    }
    return res;
  }

  // 1. Authenticate & Profile Verification
  async function verifySession() {
    try {
      const res = await adminFetch('/api/admin/me');
      if (!res) return false;
      const data = await res.json();
      if (!data.success || !data.user) {
        window.location.href = '/login.html?mode=admin';
        return false;
      }
      currentAdminUser = data.user;
      adminUserPill.textContent = `[ADMIN: ${data.user.username.toUpperCase()}]`;
      adminUserPill.className = 'status-badge admin';
      return true;
    } catch (err) {
      window.location.href = '/login.html?mode=admin';
      return false;
    }
  }

  // 2. Fetch System Stats
  async function fetchStats() {
    try {
      const res = await adminFetch('/api/admin/stats');
      if (!res) return;
      const data = await res.json();
      if (data.success && data.stats) {
        statTotalUsers.textContent = data.stats.total_users;
        statSuspendedUsers.textContent = data.stats.suspended_users;
        statAdmins.textContent = data.stats.admin_users;
        statTotalHabits.textContent = data.stats.total_habits;
      }
    } catch (err) {
      console.error('[ERROR] Failed to load stats:', err);
    }
  }

  // 3. Fetch Users
  async function fetchUsers() {
    try {
      const res = await adminFetch('/api/admin/users');
      if (!res) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        allUsersList = data.users;
        populateAuditUserSelect(allUsersList);
        applyCurrentKpiFilter();
      }
    } catch (err) {
      console.error('[ERROR] Failed to load users:', err);
    }
  }

  // 4. Fetch All Habits (for Total Habits view)
  async function fetchAllHabits() {
    try {
      const res = await adminFetch('/api/admin/habits');
      if (!res) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.habits)) {
        allHabitsList = data.habits;
        if (currentKpiFilter === 'all-habits') {
          renderAllHabitsTable(allHabitsList);
        }
      }
    } catch (err) {
      console.error('[ERROR] Failed to load habits:', err);
    }
  }

  // 5. KPI Filter Management
  function setKpiFilter(filterName) {
    currentKpiFilter = filterName;

    // Update active highlight classes
    [kpiCardTotalUsers, kpiCardSuspendedUsers, kpiCardAdmins, kpiCardTotalHabits].forEach(card => {
      if (card) card.classList.remove('active-kpi-filter');
    });

    if (filterName === 'all-users') {
      kpiCardTotalUsers.classList.add('active-kpi-filter');
    } else if (filterName === 'suspended-users') {
      kpiCardSuspendedUsers.classList.add('active-kpi-filter');
    } else if (filterName === 'admin-users') {
      kpiCardAdmins.classList.add('active-kpi-filter');
    } else if (filterName === 'all-habits') {
      kpiCardTotalHabits.classList.add('active-kpi-filter');
    }

    applyCurrentKpiFilter();
  }

  function applyCurrentKpiFilter() {
    const query = userFilterInput.value.toLowerCase().trim();

    if (currentKpiFilter === 'all-habits') {
      usersTableWrapper.style.display = 'none';
      allHabitsTableWrapper.style.display = 'block';
      mainTableTitle.textContent = 'All User Habits (Global Telemetry)';
      userFilterInput.placeholder = 'Filter habits by title, category, owner...';

      let filteredHabits = allHabitsList;
      if (query) {
        filteredHabits = allHabitsList.filter(h =>
          (h.title && h.title.toLowerCase().includes(query)) ||
          (h.owner_username && h.owner_username.toLowerCase().includes(query)) ||
          (h.category && h.category.toLowerCase().includes(query)) ||
          String(h.id).includes(query)
        );
      }
      renderAllHabitsTable(filteredHabits);
      return;
    }

    // User filters
    usersTableWrapper.style.display = 'block';
    allHabitsTableWrapper.style.display = 'none';
    userFilterInput.placeholder = 'Filter by username/email...';

    let usersToDisplay = allUsersList;

    if (currentKpiFilter === 'suspended-users') {
      mainTableTitle.textContent = 'Suspended User Accounts';
      usersToDisplay = allUsersList.filter(u => u.status === 'suspended');
    } else if (currentKpiFilter === 'admin-users') {
      mainTableTitle.textContent = 'System Administrators';
      usersToDisplay = allUsersList.filter(u => u.role === 'admin');
    } else {
      mainTableTitle.textContent = 'Registered Accounts & Access Control';
      usersToDisplay = allUsersList;
    }

    if (query) {
      usersToDisplay = usersToDisplay.filter(u =>
        (u.username && u.username.toLowerCase().includes(query)) ||
        (u.email && u.email.toLowerCase().includes(query)) ||
        String(u.id).includes(query)
      );
    }

    renderUsersTable(usersToDisplay);
  }

  function renderUsersTable(users) {
    if (users.length === 0) {
      usersTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">No user records match this filter.</td></tr>';
      return;
    }

    usersTableBody.innerHTML = users.map(u => {
      const isAdmin = u.role === 'admin';
      const isSuspended = u.status === 'suspended';
      const isSelf = currentAdminUser && u.id === currentAdminUser.id;
      const formattedDate = u.created_at ? u.created_at.split('T')[0] : '--';

      return `
        <tr style="cursor: pointer;" onclick="if (!event.target.closest('button')) window.adminApp.inspectUserHabits(${u.id}, '${escapeHtml(u.username)}')">
          <td class="col-mono">${u.id}</td>
          <td style="font-weight: 600;">
            ${escapeHtml(u.username)}
            ${isSelf ? '<span style="font-size: 0.6875rem; color: var(--accent-primary); margin-left: 4px;">(you)</span>' : ''}
          </td>
          <td>${escapeHtml(u.email || '--')}</td>
          <td>
            <span class="status-badge ${isAdmin ? 'admin' : 'user'}">
              ${isAdmin ? '[ADMIN]' : '[USER]'}
            </span>
          </td>
          <td>
            <span class="status-badge ${isSuspended ? 'suspended' : 'active'}">
              ${isSuspended ? '[SUSPENDED]' : '[ACTIVE]'}
            </span>
          </td>
          <td class="numeric-value">${u.habit_count || 0}</td>
          <td class="col-mono">${formattedDate}</td>
          <td style="text-align: right;">
            <div class="table-actions" style="justify-content: flex-end;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.inspectUserHabits(${u.id}, '${escapeHtml(u.username)}')">
                Inspect / Edit
              </button>
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.viewUserAudit('${escapeHtml(u.username)}')">
                Audit
              </button>
              ${!isSelf ? `
                <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.toggleRole(${u.id}, '${u.role}')">
                  ${isAdmin ? 'Demote' : 'Promote'}
                </button>
                <button type="button" class="btn ${isSuspended ? 'btn-secondary' : 'btn-danger-outline'} btn-sm" onclick="window.adminApp.toggleStatus(${u.id}, '${u.status}')">
                  ${isSuspended ? 'Activate' : 'Suspend'}
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" onclick="window.adminApp.deleteUser(${u.id}, '${escapeHtml(u.username)}')">
                  Delete
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderAllHabitsTable(habits) {
    if (habits.length === 0) {
      allHabitsTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 24px;">No habit records found.</td></tr>';
      return;
    }

    allHabitsTableBody.innerHTML = habits.map(h => {
      const isArchived = Boolean(h.is_archived);
      return `
        <tr>
          <td class="col-mono">${h.id}</td>
          <td style="font-weight: 600;">
            <a href="#" style="color: var(--accent-primary); text-decoration: underline;" onclick="event.preventDefault(); window.adminApp.inspectUserHabits(${h.user_id}, '${escapeHtml(h.owner_username)}')">
              ${escapeHtml(h.owner_username)} (ID: ${h.user_id})
            </a>
          </td>
          <td style="font-weight: 600;">${escapeHtml(h.title)}</td>
          <td><span class="status-badge user">${escapeHtml(h.category || 'General')}</span></td>
          <td>${escapeHtml(h.frequency || 'daily')} (Target: ${h.target_per_day || 1})</td>
          <td class="numeric-value" style="color: var(--status-success); font-weight: 700;">${h.current_streak || 0}d</td>
          <td><span class="status-badge ${isArchived ? 'suspended' : 'active'}">${isArchived ? '[ARCHIVED]' : '[ACTIVE]'}</span></td>
          <td style="text-align: right;">
            <div class="table-actions" style="justify-content: flex-end;">
              <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.openEditHabitModal(${h.id}, '${escapeHtml(h.title)}', '${escapeHtml(h.category || '')}', '${escapeHtml(h.frequency || 'daily')}', ${h.target_per_day || 1})">
                Edit Habit
              </button>
              <button type="button" class="btn btn-danger-outline btn-sm" onclick="window.adminApp.deleteHabit(${h.id})">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // 6. Role & Status Toggles
  async function toggleRole(userId, currentRole) {
    const newRole = currentRole === 'admin' ? 'standard_user' : 'admin';
    const actionLabel = newRole === 'admin' ? 'promote this user to Admin' : 'demote this user to Standard User';
    if (!confirm(`Are you sure you want to ${actionLabel}?`)) return;

    try {
      const res = await adminFetch(`/api/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole })
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        fetchUsers();
        fetchStats();
      } else {
        alert('[ERROR] ' + (data.error || 'Failed to update role'));
      }
    } catch (err) {
      alert('[ERROR] Network error: ' + err.message);
    }
  }

  async function toggleStatus(userId, currentStatus) {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    const actionLabel = newStatus === 'suspended' ? 'SUSPEND this user account' : 'ACTIVATE this user account';
    if (!confirm(`Are you sure you want to ${actionLabel}?`)) return;

    try {
      const res = await adminFetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        fetchUsers();
        fetchStats();
      } else {
        alert('[ERROR] ' + (data.error || 'Failed to update status'));
      }
    } catch (err) {
      alert('[ERROR] Network error: ' + err.message);
    }
  }

  // 7. Delete User
  async function deleteUser(userId, username) {
    if (!confirm(`CAUTION: Deleting user "${username}" (ID: ${userId}) will permanently purge all their habits, check-ins, streaks, and todos via PostgreSQL CASCADE.\n\nProceed?`)) {
      return;
    }

    try {
      const res = await adminFetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        if (inspectingUserId === userId) {
          closeInspector();
        }
        fetchUsers();
        fetchStats();
        fetchAllHabits();
      } else {
        alert('[ERROR] ' + (data.error || 'Failed to delete user'));
      }
    } catch (err) {
      alert('[ERROR] Network error: ' + err.message);
    }
  }

  // 8. User Habit & Profile Drill-Down Inspector
  async function inspectUserHabits(userId, fallbackUsername = '') {
    inspectingUserId = userId;
    inspectorUserTitle.textContent = `User Profile & Habit Inspector (User #${userId})`;
    habitInspectorSection.style.display = 'block';
    habitInspectorSection.scrollIntoView({ behavior: 'smooth' });

    inspectorEditPassword.value = '';
    inspectorUserMsg.style.display = 'none';
    inspectorHabitsContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8125rem;">Loading user details & habit records...</div>';

    try {
      const res = await adminFetch(`/api/admin/users/${userId}/details`);
      if (!res) return;
      const data = await res.json();

      if (!data.success || !data.user) {
        inspectorHabitsContainer.innerHTML = '<div style="color: var(--status-danger);">Failed to load user details.</div>';
        return;
      }

      const u = data.user;
      inspectorUserTitle.textContent = `User Profile & Habit Records: ${u.username} (ID: ${u.id})`;
      inspectorEditUsername.value = u.username;
      inspectorEditRole.value = u.role;
      inspectorEditStatus.value = u.status;

      const habits = data.habits || [];
      if (habits.length === 0) {
        inspectorHabitsContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8125rem; padding: 12px 0;">This user currently has zero habits recorded.</div>';
        return;
      }

      inspectorHabitsContainer.innerHTML = habits.map(h => `
        <div class="habit-card">
          <div>
            <div class="habit-card-title">${escapeHtml(h.title)}</div>
            <div class="habit-card-meta">
              Habit ID: ${h.id || h.habit_id} &bull; Category: <strong>${escapeHtml(h.category || 'General')}</strong> &bull; Frequency: ${escapeHtml(h.frequency || 'daily')}<br>
              Target: ${h.target_per_day || 1} &bull; Current Streak: <strong style="color: var(--status-success);">${h.current_streak || 0}d</strong> &bull; ${h.is_archived ? '[ARCHIVED]' : '[ACTIVE]'}
            </div>
          </div>
          <div class="habit-card-actions">
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.openEditHabitModal(${h.id || h.habit_id}, '${escapeHtml(h.title)}', '${escapeHtml(h.category || '')}', '${escapeHtml(h.frequency || 'daily')}', ${h.target_per_day || 1})">
              Edit Habit
            </button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.adminApp.toggleHabitArchive(${h.id || h.habit_id}, ${Boolean(h.is_archived)})">
              ${h.is_archived ? 'Unarchive' : 'Archive'}
            </button>
            <button type="button" class="btn btn-danger-outline btn-sm" onclick="window.adminApp.deleteHabit(${h.id || h.habit_id})">
              Delete
            </button>
          </div>
        </div>
      `).join('');
    } catch (err) {
      inspectorHabitsContainer.innerHTML = `<div style="color: var(--status-danger);">Error fetching details: ${err.message}</div>`;
    }
  }

  function closeInspector() {
    habitInspectorSection.style.display = 'none';
    inspectingUserId = null;
  }

  // Save User Profile from Inspector
  async function saveInspectorUser() {
    if (!inspectingUserId) return;

    const username = inspectorEditUsername.value.trim();
    const role = inspectorEditRole.value;
    const status = inspectorEditStatus.value;
    const password = inspectorEditPassword.value.trim();

    if (!username) {
      showInspectorUserMsg('[ERROR] Username cannot be empty', 'danger');
      return;
    }

    saveInspectorUserBtn.disabled = true;
    saveInspectorUserBtn.textContent = 'Saving...';

    try {
      const payload = { username, role, status };
      if (password) {
        payload.password = password;
      }

      const res = await adminFetch(`/api/admin/users/${inspectingUserId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      saveInspectorUserBtn.disabled = false;
      saveInspectorUserBtn.textContent = 'Save User Profile';

      if (!res) return;
      const data = await res.json();
      if (data.success) {
        showInspectorUserMsg('[SUCCESS] User profile updated successfully', 'success');
        inspectorEditPassword.value = '';
        fetchUsers();
        fetchStats();
      } else {
        showInspectorUserMsg('[ERROR] ' + (data.error || 'Failed to update user'), 'danger');
      }
    } catch (err) {
      saveInspectorUserBtn.disabled = false;
      saveInspectorUserBtn.textContent = 'Save User Profile';
      showInspectorUserMsg('[ERROR] Network error: ' + err.message, 'danger');
    }
  }

  function showInspectorUserMsg(msg, type = 'success') {
    inspectorUserMsg.textContent = msg;
    inspectorUserMsg.style.display = 'block';
    inspectorUserMsg.style.color = type === 'success' ? 'var(--status-success)' : 'var(--status-danger)';
  }

  // 9. Habit Edit Modal
  function openEditHabitModal(habitId, title, category, frequency, target) {
    modalHabitId.value = habitId;
    modalHabitTitle.value = title || '';
    modalHabitCategory.value = category || '';
    modalHabitFrequency.value = frequency || 'daily';
    modalHabitTarget.value = target || 1;

    modalHabitErrorBox.style.display = 'none';
    modalHabitErrorBox.textContent = '';
    editHabitModal.style.display = 'flex';
    modalHabitTitle.focus();
  }

  function closeEditHabitModal() {
    editHabitModal.style.display = 'none';
    modalHabitId.value = '';
  }

  async function submitHabitEdit() {
    const habitId = modalHabitId.value;
    const title = modalHabitTitle.value.trim();
    const category = modalHabitCategory.value.trim();
    const frequency = modalHabitFrequency.value.trim();
    const target = parseInt(modalHabitTarget.value, 10) || 1;

    if (!title) {
      modalHabitErrorBox.textContent = '[ERROR] Habit title is required';
      modalHabitErrorBox.style.display = 'block';
      return;
    }

    saveHabitBtn.disabled = true;
    saveHabitBtn.textContent = 'Saving...';

    try {
      const res = await adminFetch(`/api/admin/habits/${habitId}`, {
        method: 'PUT',
        body: JSON.stringify({
          title,
          category,
          frequency,
          target_per_day: target
        })
      });

      saveHabitBtn.disabled = false;
      saveHabitBtn.textContent = 'Save Habit';

      if (!res) return;
      const data = await res.json();
      if (data.success) {
        closeEditHabitModal();
        if (inspectingUserId) {
          inspectUserHabits(inspectingUserId);
        }
        fetchAllHabits();
        fetchStats();
      } else {
        modalHabitErrorBox.textContent = '[ERROR] ' + (data.error || 'Failed to update habit');
        modalHabitErrorBox.style.display = 'block';
      }
    } catch (err) {
      saveHabitBtn.disabled = false;
      saveHabitBtn.textContent = 'Save Habit';
      modalHabitErrorBox.textContent = '[ERROR] Network error: ' + err.message;
      modalHabitErrorBox.style.display = 'block';
    }
  }

  async function toggleHabitArchive(habitId, currentArchived) {
    try {
      const res = await adminFetch(`/api/admin/habits/${habitId}`, {
        method: 'PATCH',
        body: JSON.stringify({ is_archived: !currentArchived })
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        if (inspectingUserId) {
          inspectUserHabits(inspectingUserId);
        }
        fetchAllHabits();
        fetchStats();
      }
    } catch (err) {
      alert('[ERROR] Failed to update habit: ' + err.message);
    }
  }

  async function deleteHabit(habitId) {
    if (!confirm(`Are you sure you want to permanently delete habit #${habitId}? Check-ins and streak records will be purged.`)) return;
    try {
      const res = await adminFetch(`/api/admin/habits/${habitId}`, {
        method: 'DELETE'
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        if (inspectingUserId) {
          inspectUserHabits(inspectingUserId);
        }
        fetchStats();
        fetchUsers();
        fetchAllHabits();
      }
    } catch (err) {
      alert('[ERROR] Failed to delete habit: ' + err.message);
    }
  }

  // 10. Backups Export & Verification
  async function exportBackup() {
    backupExportStatus.textContent = 'Generating PostgreSQL snapshot...';
    try {
      const res = await adminFetch('/api/admin/backups');
      if (!res) return;
      const data = await res.json();
      if (data.success && data.backup) {
        const jsonStr = JSON.stringify(data.backup, null, 2);
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `habit-tracker-pg-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        backupExportStatus.textContent = `Export complete: ${data.backup.counts.users} users, ${data.backup.counts.habits} habits saved.`;
      } else {
        backupExportStatus.textContent = '[ERROR] Export failed: ' + (data.error || 'Server error');
      }
    } catch (err) {
      backupExportStatus.textContent = '[ERROR] ' + err.message;
    }
  }

  async function verifyRestore() {
    const file = restoreFileInput.files[0];
    if (!file) {
      backupRestoreStatus.textContent = '[ERROR] Please select a .json backup file first';
      return;
    }

    backupRestoreStatus.textContent = 'Verifying payload structure...';
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);

      const res = await adminFetch('/api/admin/backups/restore', {
        method: 'POST',
        body: JSON.stringify({ backup: parsed })
      });
      if (!res) return;
      const data = await res.json();
      if (data.success) {
        backupRestoreStatus.textContent = '[VERIFIED] Snapshot schema verified successfully. Compatible with PostgreSQL.';
      } else {
        backupRestoreStatus.textContent = '[ERROR] Verification failed: ' + (data.error || 'Malformed backup');
      }
    } catch (err) {
      backupRestoreStatus.textContent = '[ERROR] Parse error: ' + err.message;
    }
  }

  // 11. Java Bridge Logs
  async function fetchLogs() {
    try {
      const res = await adminFetch('/api/admin/logs');
      if (!res) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        logOutputStream.innerHTML = data.logs.map(log => `
          <div class="log-entry">
            <span class="log-timestamp">[${escapeHtml(log.timestamp.split('T')[1]?.replace('Z', '') || log.timestamp)}]</span>
            <span class="log-level ${log.level.toLowerCase()}">[${log.level}]</span>
            <span class="log-message">${escapeHtml(log.message)}</span>
          </div>
        `).join('');
      }
    } catch (err) {
      console.error('[ERROR] Failed to fetch logs:', err);
    }
  }

  // 12. Telemetry Ping
  async function pingMetrics() {
    try {
      const res = await adminFetch('/api/admin/metrics');
      if (!res) return;
      const data = await res.json();
      if (data.success && data.metrics) {
        if (data.metrics.jvm_status === 'ONLINE') {
          jvmStatusPill.textContent = '[JVM: ONLINE]';
          jvmStatusPill.className = 'status-badge success';
        } else {
          jvmStatusPill.textContent = '[JVM: DEGRADED]';
          jvmStatusPill.className = 'status-badge danger';
        }
      }
    } catch (e) {}
  }

  // 13. Logout
  async function handleLogout() {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch (e) {}
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/login.html?mode=admin';
  }

  // 14. Audit Log & Governance
  function populateAuditUserSelect(users) {
    if (!auditUserSelect) return;
    const currentVal = auditUserSelect.value;
    auditUserSelect.innerHTML = '<option value="">All Users (System-wide)</option>' +
      users.map(u => `<option value="${escapeHtml(u.username)}">${escapeHtml(u.username)} (ID: ${u.id})</option>`).join('');
    if (currentVal) {
      auditUserSelect.value = currentVal;
    }
  }

  async function fetchAuditLogs(filterUser = '') {
    if (!auditLogsTableBody) return;
    try {
      let url = '/api/admin/audit-logs';
      if (filterUser) {
        url += `?user=${encodeURIComponent(filterUser)}`;
      }
      const res = await adminFetch(url);
      if (!res) return;
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        renderAuditLogsTable(data.logs);
      } else {
        auditLogsTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Failed to load audit logs.</td></tr>';
      }
    } catch (err) {
      console.error('[ERROR] Failed to fetch audit logs:', err);
      auditLogsTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">Failed to load audit logs.</td></tr>';
    }
  }

  function renderAuditLogsTable(logs) {
    if (!auditLogsTableBody) return;
    if (logs.length === 0) {
      auditLogsTableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 24px;">No audit records found.</td></tr>';
      return;
    }

    auditLogsTableBody.innerHTML = logs.map(log => {
      const formattedDate = log.created_at ? new Date(log.created_at).toLocaleString() : '--';
      let badgeClass = 'user';
      if (log.action.includes('DELETE') || log.action.includes('SUSPEND')) {
        badgeClass = 'danger';
      } else if (log.action.includes('UPDATE') || log.action.includes('ROLE')) {
        badgeClass = 'admin';
      } else if (log.action.includes('ACTIVATE') || log.action.includes('RESTORE')) {
        badgeClass = 'success';
      }

      return `
        <tr>
          <td class="col-mono">${log.log_id}</td>
          <td style="font-weight: 600;">${escapeHtml(log.admin_username)}</td>
          <td><span class="status-badge ${badgeClass}">[${escapeHtml(log.action)}]</span></td>
          <td style="font-family: monospace; font-size: 0.8125rem; color: var(--text-primary); word-break: break-word;">${escapeHtml(log.target_info || '--')}</td>
          <td class="col-mono">${formattedDate}</td>
        </tr>
      `;
    }).join('');
  }

  function renderSpecificUserProperties(username) {
    if (!specificUserAuditCard || !specificUserProperties) return;
    if (!username) {
      specificUserAuditCard.style.display = 'none';
      return;
    }

    const user = allUsersList.find(u => u.username && u.username.toLowerCase() === username.toLowerCase());
    specificUserAuditCard.style.display = 'block';
    specificAuditTitle.textContent = `Audited User: ${username}`;

    if (!user) {
      specificUserProperties.innerHTML = `<div>Searching audit records for username: <strong>${escapeHtml(username)}</strong></div>`;
      return;
    }

    const isAdmin = user.role === 'admin';
    const isSuspended = user.status === 'suspended';
    const formattedDate = user.created_at ? user.created_at.split('T')[0] : '--';

    specificUserProperties.innerHTML = `
      <div><strong>User ID:</strong> <span class="col-mono">${user.id}</span></div>
      <div><strong>Username:</strong> ${escapeHtml(user.username)}</div>
      <div><strong>Email:</strong> ${escapeHtml(user.email || 'None')}</div>
      <div><strong>Role:</strong> <span class="status-badge ${isAdmin ? 'admin' : 'user'}">${isAdmin ? '[ADMIN]' : '[USER]'}</span></div>
      <div><strong>Status:</strong> <span class="status-badge ${isSuspended ? 'suspended' : 'active'}">${isSuspended ? '[SUSPENDED]' : '[ACTIVE]'}</span></div>
      <div><strong>Total Habits:</strong> ${user.habit_count || 0}</div>
      <div><strong>Created At:</strong> <span class="col-mono">${formattedDate}</span></div>
    `;
  }

  function viewUserAudit(username) {
    if (!username) return;
    if (auditUserSelect) auditUserSelect.value = username;
    if (auditUserSearch) auditUserSearch.value = username;
    renderSpecificUserProperties(username);
    fetchAuditLogs(username);
    const auditSection = document.getElementById('audit-section');
    if (auditSection) {
      auditSection.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Utility: HTML Escaping
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Filter Listeners
  userFilterInput.addEventListener('input', () => {
    applyCurrentKpiFilter();
  });

  // KPI Card Click Handlers
  kpiCardTotalUsers.addEventListener('click', () => setKpiFilter('all-users'));
  kpiCardSuspendedUsers.addEventListener('click', () => setKpiFilter('suspended-users'));
  kpiCardAdmins.addEventListener('click', () => setKpiFilter('admin-users'));
  kpiCardTotalHabits.addEventListener('click', () => setKpiFilter('all-habits'));

  // Bind Listeners
  logoutBtn.addEventListener('click', handleLogout);
  refreshAllBtn.addEventListener('click', () => {
    fetchStats();
    fetchUsers();
    fetchAllHabits();
    fetchLogs();
    fetchAuditLogs();
    pingMetrics();
  });
  refreshUsersBtn.addEventListener('click', () => {
    fetchUsers();
    fetchAllHabits();
  });
  closeInspectorBtn.addEventListener('click', closeInspector);
  saveInspectorUserBtn.addEventListener('click', saveInspectorUser);
  exportBackupBtn.addEventListener('click', exportBackup);
  verifyRestoreBtn.addEventListener('click', verifyRestore);
  refreshLogsBtn.addEventListener('click', fetchLogs);
  clearLogsBtn.addEventListener('click', () => {
    logOutputStream.innerHTML = '<div style="color: var(--text-muted); font-size: 0.8125rem;">Log console cleared.</div>';
  });

  // Audit Listeners
  if (auditUserSelect) {
    auditUserSelect.addEventListener('change', () => {
      const selectedUser = auditUserSelect.value;
      if (auditUserSearch) auditUserSearch.value = selectedUser;
      renderSpecificUserProperties(selectedUser);
      fetchAuditLogs(selectedUser);
    });
  }

  if (auditUserSearch) {
    let searchTimeout = null;
    auditUserSearch.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const query = auditUserSearch.value.trim();
        if (auditUserSelect) {
          const match = Array.from(auditUserSelect.options).find(o => o.value.toLowerCase() === query.toLowerCase());
          auditUserSelect.value = match ? match.value : '';
        }
        renderSpecificUserProperties(query);
        fetchAuditLogs(query);
      }, 300);
    });
  }

  if (refreshAuditBtn) {
    refreshAuditBtn.addEventListener('click', () => {
      const user = (auditUserSearch ? auditUserSearch.value.trim() : '') || (auditUserSelect ? auditUserSelect.value : '');
      fetchAuditLogs(user);
    });
  }

  if (clearSpecificAuditBtn) {
    clearSpecificAuditBtn.addEventListener('click', () => {
      if (auditUserSelect) auditUserSelect.value = '';
      if (auditUserSearch) auditUserSearch.value = '';
      renderSpecificUserProperties('');
      fetchAuditLogs('');
    });
  }

  // Habit Modal Listeners
  closeHabitModalX.addEventListener('click', closeEditHabitModal);
  cancelHabitModalBtn.addEventListener('click', closeEditHabitModal);
  saveHabitBtn.addEventListener('click', submitHabitEdit);

  // Expose global actions for inline handlers
  window.adminApp = {
    toggleRole,
    toggleStatus,
    deleteUser,
    inspectUserHabits,
    openEditHabitModal,
    toggleHabitArchive,
    deleteHabit,
    viewUserAudit
  };

  // Bootstrap Application
  verifySession().then(valid => {
    if (valid) {
      fetchStats();
      fetchUsers();
      fetchAllHabits();
      fetchLogs();
      fetchAuditLogs();
      pingMetrics();
    }
  });
});
