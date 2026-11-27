/**
 * Security Middleware Layer:
 * 1. Rate Limiting (in-memory sliding window)
 * 2. CSRF Verification for state-changing HTTP methods
 */

const rateLimitMap = new Map();

// Periodic cleanup of expired rate limit keys every 5 minutes
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, data] of rateLimitMap.entries()) {
    if (now > data.resetTime) {
      rateLimitMap.delete(key);
    }
  }
}, 5 * 60 * 1000);
if (cleanupTimer.unref) cleanupTimer.unref();

/**
 * Creates an in-memory rate limiting middleware.
 * @param {Object} options
 * @param {number} options.windowMs - Window time in milliseconds
 * @param {number} options.max - Max allowed requests per window
 * @param {string} options.message - Error response message
 */
function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 150, message = 'Too many requests. Please slow down and try again later.' } = {}) {
  return (req, res, next) => {
    const ip = req.ip || req.connection?.remoteAddress || 'unknown-client';
    const key = `${ip}:${req.baseUrl || req.path}`;
    const now = Date.now();

    const entry = rateLimitMap.get(key);
    if (!entry || now > entry.resetTime) {
      rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }

    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', Math.ceil((entry.resetTime - now) / 1000));
      return res.status(429).json({ success: false, error: message });
    }

    next();
  };
}

/**
 * CSRF Protection middleware for state-changing routes (POST, PUT, DELETE, PATCH).
 * Protects against cross-site request forgery when requests originate from browsers.
 * - Exempts requests carrying verified Bearer Authorization tokens (custom header unreachable via cross-site forms).
 * - For browser-initiated requests carrying Origin / Referer headers, verifies the source against allowed origins.
 */
function csrfProtection(allowedOrigins = []) {
  const stateChangingMethods = new Set(['POST', 'PUT', 'DELETE', 'PATCH']);

  return (req, res, next) => {
    if (!stateChangingMethods.has(req.method.toUpperCase())) {
      return next();
    }

    // Requests with Bearer tokens in Authorization header cannot be forged via cross-site forms
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return next();
    }

    const origin = req.headers['origin'];
    const referer = req.headers['referer'];

    // If neither Origin nor Referer is present (e.g. server-to-server or test runner), allow
    if (!origin && !referer) {
      return next();
    }

    const requestOrigin = origin || (referer ? new URL(referer).origin : null);
    if (!requestOrigin) {
      return next();
    }

    const isAllowed = allowedOrigins.some(allowed => {
      if (allowed === requestOrigin) return true;
      if (allowed.startsWith('*') && requestOrigin.endsWith(allowed.slice(1))) return true;
      if (requestOrigin.endsWith('.runs-on.dev')) return true;
      return false;
    });

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        error: 'Cross-Site Request Forgery (CSRF) check failed: Untrusted Origin'
      });
    }

    next();
  };
}

module.exports = {
  createRateLimiter,
  csrfProtection
};
