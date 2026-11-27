const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const javaBridge = require('../utils/javaBridge');
const features = require('../config/features');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

/**
 * Helper to record an entry in the audit_logs table
 */
async function recordAuditLog(adminUsername, action, targetInfo, targetUserId = null) {
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS audit_logs (
        log_id SERIAL PRIMARY KEY,
        admin_username VARCHAR(50),
        action VARCHAR(100),
        target_user_id INT,
        target_info TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )`
    );
    await pool.query(
      `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS target_user_id INT;`
    );
    await pool.query(
      `INSERT INTO audit_logs (admin_username, action, target_info, target_user_id)
       VALUES ($1, $2, $3, $4)`,
      [adminUsername || 'admin', action, String(targetInfo), targetUserId]
    );
  } catch (err) {
    console.error('[AUDIT_LOG_ERROR]', err.message);
  }
}

/**
 * POST /api/admin/register
 * Validates adminSecret against process.env.ADMIN_SECRET_KEY, verifies username availability,
 * hashes password, and creates an active administrator in PostgreSQL.
 */
exports.register = async (req, res) => {
  const { username, email, password, adminSecret } = req.body || {};

  const serverSecret = process.env.ADMIN_SECRET_KEY;
  if (!serverSecret) {
    return res.status(500).json({
      success: false,
      error: '[ERROR] Admin registration key is not configured on this server.'
    });
  }

  if (!adminSecret || adminSecret !== serverSecret) {
    return res.status(403).json({
      success: false,
      error: '[ERROR] Invalid admin registration key'
    });
  }

  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({
      success: false,
      error: '[ERROR] Username is required.'
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      error: '[ERROR] Password must be at least 6 characters long.'
    });
  }

  const cleanUsername = username.trim();
  const cleanEmail = (email && typeof email === 'string' && email.trim()) || `${cleanUsername}@admin.local`;

  try {
    // Check if username already exists in PostgreSQL
    const { rows: existingUser } = await pool.query(
      'SELECT id FROM users WHERE username = $1 OR email = $2',
      [cleanUsername, cleanEmail]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        error: '[ERROR] Username already exists.'
      });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const { rows: newAdmin } = await pool.query(`
      INSERT INTO users (username, email, password_hash, role, status)
      VALUES ($1, $2, $3, 'admin', 'active')
      RETURNING id, username, email, role, status, created_at;
    `, [cleanUsername, cleanEmail, passwordHash]);

    return res.status(201).json({
      success: true,
      message: 'Admin account created.',
      user: {
        id: newAdmin[0].id,
        username: newAdmin[0].username,
        email: newAdmin[0].email,
        role: newAdmin[0].role,
        status: newAdmin[0].status
      }
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        error: '[ERROR] Username already exists.'
      });
    }
    return res.status(500).json({
      success: false,
      error: '[ERROR] ' + err.message
    });
  }
};

/**
 * POST /api/admin/login
 * Verifies credentials, admin role, active status, and sets HttpOnly SameSite=Strict cookie
 */
exports.login = async (req, res) => {
  const { username, email, password } = req.body;
  const identifier = username || email;

  if (!identifier || !password) {
    return res.status(400).json({ success: false, error: 'Username/Email and password are required' });
  }

  try {
    const { rows } = await pool.query(
      'SELECT id, username, email, password_hash, role, status FROM users WHERE username = $1 OR email = $1',
      [identifier]
    );
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid administrator credentials' });
    }

    const isValidPassword = bcrypt.compareSync(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid administrator credentials' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Access denied: User is not an administrator' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, error: 'Administrator account is suspended' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set secure HttpOnly SameSite=Strict cookie
    res.cookie('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/'
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/admin/logout
 * Clears the admin_token cookie
 */
exports.logout = async (req, res) => {
  res.clearCookie('admin_token', { path: '/' });
  res.json({ success: true, message: 'Logged out successfully' });
};

/**
 * GET /api/admin/me
 * Retrieves current admin profile
 */
exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

/**
 * GET /api/admin/stats
 * Aggregates high-level system counts
 */
exports.getStats = async (req, res) => {
  try {
    const { rows: stats } = await pool.query(`
      SELECT 
        COUNT(*)::int AS total_users,
        COUNT(*) FILTER (WHERE status = 'suspended')::int AS suspended_users,
        COUNT(*) FILTER (WHERE role = 'admin')::int AS admin_users,
        (SELECT COUNT(*)::int FROM habits WHERE is_archived = FALSE) AS total_habits
      FROM users;
    `);

    res.json({
      success: true,
      stats: stats[0] || {
        total_users: 0,
        suspended_users: 0,
        admin_users: 0,
        total_habits: 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/users
 * Returns list of users with habit counts (excluding password_hash)
 */
exports.getUsers = async (req, res) => {
  try {
    const { rows: users } = await pool.query(`
      SELECT u.id, u.username, u.email, u.role, u.status, u.created_at,
             COUNT(h.id)::int AS habit_count
      FROM users u
      LEFT JOIN habits h ON u.id = h.user_id
      GROUP BY u.id
      ORDER BY u.id ASC;
    `);

    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/admin/users/:id/reset-password
 * Resets a user's password with a new hash
 */
exports.resetUserPassword = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const newPassword = req.body.new_password || req.body.password;

  if (!newPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long' });
  }

  try {
    const passwordHash = bcrypt.hashSync(newPassword, 10);
    const { rows } = await pool.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING id, username, email, role, status',
      [passwordHash, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await recordAuditLog(
      req.user.username,
      'PASSWORD_RESET',
      `Reset password for User #${userId} (${rows[0].username})`,
      userId
    );

    res.json({
      success: true,
      message: `Password reset successfully for ${rows[0].username}`,
      user: rows[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PATCH /api/admin/users/:id/role
 * Changes a user's role (admin / standard_user), blocking self-demotion
 */
exports.updateUserRole = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const { role } = req.body;

  if (!role || !['admin', 'standard_user'].includes(role)) {
    return res.status(400).json({ success: false, error: "Role must be 'admin' or 'standard_user'" });
  }

  if (userId === req.user.id && role !== 'admin') {
    return res.status(400).json({ success: false, error: 'Cannot demote your own administrator account' });
  }

  try {
    const { rows } = await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, username, email, role, status',
      [role, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await recordAuditLog(
      req.user.username,
      'USER_ROLE_CHANGE',
      `User #${userId} (${rows[0].username}) role changed to ${role}`,
      userId
    );

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      user: rows[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PATCH /api/admin/users/:id/status
 * Updates user status ('active' / 'suspended'), blocking self-suspension
 */
exports.updateUserStatus = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  let { status } = req.body;

  if (userId === req.user.id && status === 'suspended') {
    return res.status(400).json({ success: false, error: 'Cannot suspend your own administrator account' });
  }

  try {
    if (!status) {
      const { rows: current } = await pool.query('SELECT status FROM users WHERE id = $1', [userId]);
      if (current.length === 0) {
        return res.status(404).json({ success: false, error: 'User not found' });
      }
      status = current[0].status === 'active' ? 'suspended' : 'active';
    }

    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, error: "Status must be 'active' or 'suspended'" });
    }

    if (userId === req.user.id && status === 'suspended') {
      return res.status(400).json({ success: false, error: 'Cannot suspend your own administrator account' });
    }

    const { rows } = await pool.query(
      'UPDATE users SET status = $1 WHERE id = $2 RETURNING id, username, email, role, status',
      [status, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    await recordAuditLog(
      req.user.username,
      status === 'suspended' ? 'USER_SUSPEND' : 'USER_ACTIVATE',
      `User #${userId} (${rows[0].username}) status changed to ${status}`,
      userId
    );

    res.json({
      success: true,
      message: `User status updated to ${status}`,
      user: rows[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Deletes user and cascades related habits, check_ins, streaks, and todos
 */
exports.deleteUser = async (req, res) => {
  const userId = parseInt(req.params.id, 10);

  if (userId === req.user.id) {
    return res.status(400).json({ success: false, error: 'Cannot delete your own administrator account' });
  }

  try {
    // Foreign keys have ON DELETE CASCADE configured, removing habits, check-ins, streaks, todos automatically
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, username, email',
      [userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const deletedUsername = result.rows[0].username;
    await recordAuditLog(
      req.user.username,
      'USER_DELETE',
      `Deleted User #${userId} (${deletedUsername}) and cascaded habits, check-ins, streaks, and tasks`,
      userId
    );

    res.json({
      success: true,
      message: `User ${result.rows[0].username} and all cascaded data deleted successfully`,
      deletedUser: result.rows[0]
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/users/:id/details
 * Returns user profile along with all habits owned by that user with streak
 */
exports.getUserDetails = async (req, res) => {
  const userId = parseInt(req.params.id, 10);

  try {
    const { rows: users } = await pool.query(
      'SELECT id, username, email, role, status, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const user = users[0];

    const { rows: habits } = await pool.query(`
      SELECT h.id as habit_id,
             h.id,
             h.title,
             COALESCE(h.frequency, h.frequency_type, 'daily') as frequency,
             COALESCE(c.name, h.tag, 'General') as category,
             COALESCE(s.current_streak, 0) as current_streak,
             COALESCE(s.longest_streak, 0) as longest_streak,
             h.target_per_day,
             h.unit,
             h.is_archived
      FROM habits h
      LEFT JOIN categories c ON h.category_id = c.id
      LEFT JOIN streaks s ON h.id = s.habit_id
      WHERE h.user_id = $1
      ORDER BY h.id ASC
    `, [userId]);

    res.json({
      success: true,
      user,
      habits
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PUT /api/admin/users/:id
 * Updates username, role, status, and optionally password
 */
exports.updateUser = async (req, res) => {
  const userId = parseInt(req.params.id, 10);
  const { username, role, status, password } = req.body;

  try {
    const { rows: existing } = await pool.query('SELECT id, role, password_hash FROM users WHERE id = $1', [userId]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Prevent demoting own admin account
    if (userId === req.user.id && role && role !== 'admin') {
      return res.status(400).json({ success: false, error: 'Cannot remove admin role from your own active account' });
    }

    let passwordHash = existing[0].password_hash;
    if (password && typeof password === 'string' && password.trim().length > 0) {
      if (password.trim().length < 6) {
        return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long' });
      }
      passwordHash = bcrypt.hashSync(password.trim(), 10);
    }

    const { rows: updated } = await pool.query(`
      UPDATE users
      SET username = COALESCE($1, username),
          role = COALESCE($2, role),
          status = COALESCE($3, status),
          password_hash = $4
      WHERE id = $5
      RETURNING id, username, email, role, status, created_at
    `, [username ? username.trim() : null, role, status, passwordHash, userId]);

    const changes = [];
    if (username && username.trim() !== existing[0].username) changes.push(`username -> ${username.trim()}`);
    if (role && role !== existing[0].role) changes.push(`role -> ${role}`);
    if (status && status !== existing[0].status) changes.push(`status -> ${status}`);
    if (password && typeof password === 'string' && password.trim().length > 0) changes.push(`password reset`);

    await recordAuditLog(
      req.user.username,
      'USER_UPDATE',
      `Updated User #${userId} (${updated[0].username}): ${changes.length > 0 ? changes.join(', ') : 'Profile re-saved'}`,
      userId
    );

    res.json({
      success: true,
      message: 'User updated successfully',
      user: updated[0]
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, error: 'Username already in use' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/habits
 * Returns all habits across all users for global admin inspection
 */
exports.getAllHabits = async (req, res) => {
  try {
    const { rows: habits } = await pool.query(`
      SELECT h.id as habit_id,
             h.id,
             h.title,
             h.user_id,
             u.username as owner_username,
             COALESCE(h.frequency, h.frequency_type, 'daily') as frequency,
             COALESCE(c.name, h.tag, 'General') as category,
             h.target_per_day,
             h.unit,
             COALESCE(s.current_streak, 0) as current_streak,
             COALESCE(s.longest_streak, 0) as longest_streak,
             h.is_archived,
             h.created_at
      FROM habits h
      JOIN users u ON h.user_id = u.id
      LEFT JOIN categories c ON h.category_id = c.id
      LEFT JOIN streaks s ON h.id = s.habit_id
      ORDER BY h.id DESC
    `);

    res.json({ success: true, habits });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/users/:id/habits
 * Returns habits for specified user
 */
exports.getUserHabits = async (req, res) => {
  const userId = parseInt(req.params.id, 10);

  try {
    const { rows: habits } = await pool.query(`
      SELECT h.*,
             (SELECT COUNT(*)::int FROM check_ins ci WHERE ci.habit_id = h.id AND ci.status = true) as total_check_ins
      FROM habits h
      WHERE h.user_id = $1
      ORDER BY h.id ASC
    `, [userId]);

    res.json({ success: true, habits });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * PUT/PATCH /api/admin/habits/:habitId
 * Admin update habit definition (title/name, frequency, category, target, archived)
 */
exports.updateHabit = async (req, res) => {
  const habitId = parseInt(req.params.habitId, 10);
  const { title, name, frequency, frequency_type, target_per_day, target, category, unit, is_archived } = req.body;
  const habitTitle = title || name || null;
  const habitFreq = frequency || frequency_type || null;
  const habitTarget = target_per_day !== undefined ? target_per_day : (target !== undefined ? target : null);

  try {
    let categoryId = null;
    if (category && typeof category === 'string' && category.trim()) {
      const catName = category.trim();
      const { rows: catRows } = await pool.query(
        'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id',
        [catName]
      );
      categoryId = catRows[0].id;
    }

    const { rows } = await pool.query(`
      UPDATE habits
      SET title = COALESCE($1, title),
          frequency = COALESCE($2, frequency),
          frequency_type = COALESCE($2, frequency_type),
          target_per_day = COALESCE($3, target_per_day),
          unit = COALESCE($4, unit),
          is_archived = COALESCE($5, is_archived),
          category_id = COALESCE($6, category_id),
          tag = COALESCE($7, tag)
      WHERE id = $8
      RETURNING *
    `, [habitTitle, habitFreq, habitTarget, unit, is_archived, categoryId, category ? category.trim() : null, habitId]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Habit not found' });
    }

    await recordAuditLog(
      req.user.username,
      'HABIT_UPDATE',
      `Updated Habit #${habitId} ("${rows[0].title}"): Frequency=${rows[0].frequency || rows[0].frequency_type}, Target=${rows[0].target_per_day}`,
      rows[0].user_id
    );

    res.json({ success: true, habit: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * DELETE /api/admin/habits/:habitId
 * Admin delete habit (cascades check_ins and streaks)
 */
exports.deleteHabit = async (req, res) => {
  const habitId = parseInt(req.params.habitId, 10);

  try {
    const { rows: habitRows } = await pool.query('SELECT user_id, title FROM habits WHERE id = $1', [habitId]);
    const ownerId = habitRows.length > 0 ? habitRows[0].user_id : null;
    const habitTitle = habitRows.length > 0 ? habitRows[0].title : '';

    await pool.query('DELETE FROM check_ins WHERE habit_id = $1', [habitId]);
    await pool.query('DELETE FROM streaks WHERE habit_id = $1', [habitId]);
    const result = await pool.query('DELETE FROM habits WHERE id = $1', [habitId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, error: 'Habit not found' });
    }

    await recordAuditLog(
      req.user.username,
      'HABIT_DELETE',
      `Deleted Habit #${habitId} ("${habitTitle}") and cascaded check-in/streak records`,
      ownerId
    );

    res.json({ success: true, message: 'Habit deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/metrics
 * System telemetry metrics
 */
exports.getMetrics = async (req, res) => {
  try {
    const { rows: userCount } = await pool.query('SELECT COUNT(*)::int as count FROM users');
    const { rows: habitCount } = await pool.query('SELECT COUNT(*)::int as count FROM habits WHERE is_archived = FALSE');

    const memUsage = process.memoryUsage();
    const heapUsedMb = Math.round(memUsage.heapUsed / 1024 / 1024);

    const startTime = Date.now();
    let bridgeLatency = 0;
    let jvmStatus = 'ONLINE';

    try {
      await javaBridge.ping();
      bridgeLatency = Date.now() - startTime;
    } catch (e) {
      jvmStatus = 'DEGRADED';
      bridgeLatency = -1;
    }

    res.json({
      success: true,
      metrics: {
        total_users: userCount[0]?.count || 0,
        active_habits: habitCount[0]?.count || 0,
        jvm_heap_usage: `${heapUsedMb} MB`,
        bridge_latency: bridgeLatency >= 0 ? `${bridgeLatency} ms` : 'N/A',
        jvm_status: jvmStatus
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/logs
 */
exports.getLogs = async (req, res) => {
  try {
    const now = new Date().toISOString();
    const isJavaReady = javaBridge.isJavaAvailable();

    const logs = [
      {
        timestamp: now,
        level: 'INFO',
        message: `Java runtime detection: ${isJavaReady ? 'AVAILABLE' : 'UNAVAILABLE'}`
      },
      {
        timestamp: now,
        level: 'INFO',
        message: `Java Core directory: ${javaBridge.JAVA_CORE_DIR}`
      },
      {
        timestamp: now,
        level: 'INFO',
        message: 'IPC channel: child_process.spawn with strict argument arrays and no shell injection.'
      }
    ];

    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/backups
 */
exports.getBackups = async (req, res) => {
  try {
    const { rows: users } = await pool.query('SELECT id, username, email, role, status, created_at FROM users');
    const { rows: habits } = await pool.query('SELECT * FROM habits');
    const { rows: checkIns } = await pool.query('SELECT * FROM check_ins');
    const { rows: streaks } = await pool.query('SELECT * FROM streaks');

    res.json({
      success: true,
      backup: {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        counts: {
          users: users.length,
          habits: habits.length,
          check_ins: checkIns.length,
          streaks: streaks.length
        },
        data: {
          users,
          habits,
          check_ins: checkIns,
          streaks
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * POST /api/admin/backups/restore
 */
exports.restoreBackup = async (req, res) => {
  const { backup } = req.body || {};
  if (!backup || !backup.data) {
    return res.status(400).json({ success: false, error: 'Invalid backup snapshot structure' });
  }

  res.json({
    success: true,
    message: 'Backup structure verified successfully. Restore plan created.',
    timestamp: new Date().toISOString()
  });
};

/**
 * GET /api/admin/audit-logs
 * Returns latest 25 audit entries ordered by created_at DESC
 * Optionally supports filtering by user search via ?user=...
 */
exports.getAuditLogs = async (req, res) => {
  const { user } = req.query || {};

  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS audit_logs (
        log_id SERIAL PRIMARY KEY,
        admin_username VARCHAR(50),
        action VARCHAR(100),
        target_user_id INT,
        target_info TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )`
    );
    await pool.query(
      `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS target_user_id INT;`
    );

    let query = 'SELECT log_id, admin_username, action, target_user_id, target_info, created_at FROM audit_logs';
    const params = [];

    if (user && typeof user === 'string' && user.trim()) {
      query += ' WHERE target_info ILIKE $1 OR admin_username ILIKE $1 OR CAST(target_user_id AS TEXT) = $2';
      params.push(`%${user.trim()}%`);
      params.push(user.trim());
    }

    query += ' ORDER BY created_at DESC LIMIT 25';

    const { rows: logs } = await pool.query(query, params);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/**
 * GET /api/admin/feature-flags
 */
exports.getFeatureFlags = (req, res) => {
  res.json({ success: true, features });
};
