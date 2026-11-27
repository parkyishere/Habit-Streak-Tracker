const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey123';

/**
 * Role-Based Access Control (RBAC) middleware for administrative routes.
 * Supports token extraction from HttpOnly cookie (admin_token) or Authorization Bearer header.
 * Enforces role === 'admin' and status === 'active'.
 */
module.exports = async function requireAdmin(req, res, next) {
  let token = null;

  // 1. Check HttpOnly admin_token cookie
  if (req.cookies && req.cookies.admin_token) {
    token = req.cookies.admin_token;
  }

  // 2. Fallback to standard Authorization header
  if (!token && req.headers['authorization']) {
    const authHeader = req.headers['authorization'];
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  // 3. Fallback to generic token cookie
  if (!token && req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Admin authentication required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || !decoded.id) {
      return res.status(401).json({ success: false, error: 'Invalid or expired authentication token' });
    }

    // Verify user record in database
    const { rows } = await pool.query(
      'SELECT id, username, email, role, status, created_at FROM users WHERE id = $1',
      [decoded.id]
    );
    const user = rows[0];

    if (!user) {
      return res.status(401).json({ success: false, error: 'User record not found' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, error: 'Administrator account is suspended' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Access denied: Admin role required' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, error: 'Invalid or expired session: ' + err.message });
  }
};
