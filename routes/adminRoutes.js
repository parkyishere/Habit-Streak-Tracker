const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const requireAdmin = require('../middleware/requireAdmin');

// --- Public Admin Routes (No rate limiting / attempt restrictions) ---
router.post('/login', adminController.login);
router.post('/register', adminController.register);
router.post('/logout', adminController.logout);

// --- Protected Admin Management Routes (Require requireAdmin RBAC) ---
router.use(requireAdmin);

// Profile & Stats
router.get('/me', adminController.getMe);
router.get('/stats', adminController.getStats);

// User Management CRUD
router.get('/users', adminController.getUsers);
router.get('/users/:id/details', adminController.getUserDetails);
router.put('/users/:id', adminController.updateUser);
router.post('/users/:id/reset-password', adminController.resetUserPassword);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.delete('/users/:id', adminController.deleteUser);

// User Habit Inspector & Actions
router.get('/habits', adminController.getAllHabits);
router.get('/users/:id/habits', adminController.getUserHabits);
router.put('/habits/:habitId', adminController.updateHabit);
router.patch('/habits/:habitId', adminController.updateHabit);
router.delete('/habits/:habitId', adminController.deleteHabit);

// System Telemetry, Logs & Backups
router.get('/metrics', adminController.getMetrics);
router.get('/logs', adminController.getLogs);
router.get('/audit-logs', adminController.getAuditLogs);
router.get('/backups', adminController.getBackups);
router.post('/backups/restore', adminController.restoreBackup);
router.get('/feature-flags', adminController.getFeatureFlags);

module.exports = router;
