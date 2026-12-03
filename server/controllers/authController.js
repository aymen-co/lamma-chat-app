'use strict';

const crypto = require('crypto');
const config = require('../config');
const { signToken } = require('../middleware/auth');
const { validatePhone, normalizePhone } = require('../middleware/validate');
const { badRequest, HttpError } = require('../lib/http');
const { newId } = require('../lib/ids');
const { serializeMe } = require('../lib/serialize');

function hashCode(phone, code) {
  return crypto.createHmac('sha256', config.jwtSecret).update(`${phone}:${code}`).digest('hex');
}

// Step 1: create a 4-digit code for the phone number. No SMS provider is
// connected, so the code is only echoed back when config.otpDevEcho is on.
function requestOtp(req, res) {
  const { phone } = req.body || {};
  const error = validatePhone(phone);
  if (error) throw badRequest(error);
  const db = req.app.locals.db;
  const normalized = normalizePhone(phone);
  const code = String(crypto.randomInt(0, 10000)).padStart(4, '0');
  const expiresAt = Math.floor(Date.now() / 1000) + config.otpTtlSeconds;
  db.prepare(
    `INSERT INTO otp_codes (phone, code_hash, expires_at, attempts) VALUES (?, ?, ?, 0)
     ON CONFLICT(phone) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`
  ).run(normalized, hashCode(normalized, code), expiresAt);
  const body = { sent: true, expiresInSeconds: config.otpTtlSeconds };
  if (config.otpDevEcho) body.devCode = code;
  res.json(body);
}

// Step 2: exchange the code for a session token. Creates the account on first use.
function verifyOtp(req, res) {
  const { phone, code } = req.body || {};
  const error = validatePhone(phone);
  if (error) throw badRequest(error);
  if (typeof code !== 'string' || !/^\d{4}$/.test(code)) throw badRequest('Enter the 4-digit code.');

  const db = req.app.locals.db;
  const normalized = normalizePhone(phone);
  const row = db.prepare('SELECT * FROM otp_codes WHERE phone = ?').get(normalized);
  const invalid = new HttpError(401, 'Incorrect or expired code.');
  if (!row || row.expires_at < Math.floor(Date.now() / 1000)) throw invalid;
  if (row.attempts >= config.otpMaxAttempts) {
    db.prepare('DELETE FROM otp_codes WHERE phone = ?').run(normalized);
    throw new HttpError(429, 'Too many attempts. Request a new code.');
  }
  const expected = Buffer.from(row.code_hash, 'hex');
  const actual = Buffer.from(hashCode(normalized, code), 'hex');
  if (!crypto.timingSafeEqual(expected, actual)) {
    db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE phone = ?').run(normalized);
    throw invalid;
  }
  db.prepare('DELETE FROM otp_codes WHERE phone = ?').run(normalized);

  let user = db.prepare('SELECT * FROM users WHERE phone = ?').get(normalized);
  if (!user) {
    const id = newId('usr');
    db.prepare('INSERT INTO users (id, phone, name) VALUES (?, ?, ?)').run(id, normalized, 'أنت');
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  }
  res.json({ token: signToken(user.id), user: serializeMe(db, user), needsProfile: !user.username });
}

module.exports = { requestOtp, verifyOtp };
