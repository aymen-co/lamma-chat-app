'use strict';

const jwt = require('jsonwebtoken');
const config = require('../config');

// Requires a valid "Authorization: Bearer <jwt>" header. On success sets
// req.userId; on failure responds 401. Tokens for users that no longer exist
// are rejected too.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
  const user = req.app.locals.db.prepare('SELECT id FROM users WHERE id = ?').get(payload.sub);
  if (!user) return res.status(401).json({ error: 'Invalid or expired token.' });
  req.userId = user.id;
  return next();
}

function signToken(userId) {
  return jwt.sign({ sub: userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

module.exports = { requireAuth, signToken };
