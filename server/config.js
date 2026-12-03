'use strict';

// Central configuration. Values come from the environment; .env is loaded
// when present (see .env.example). Never commit real secrets.

try {
  require('dotenv').config({ quiet: true });
} catch {
  // dotenv is only a convenience for local development.
}

const path = require('path');

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  // ':memory:' is used by the test suite.
  dbPath: process.env.DB_PATH || path.join(__dirname, 'data', 'lamma.db'),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Timezone used to format the short time labels shown next to messages.
  timezone: process.env.APP_TIMEZONE || 'Africa/Cairo',
  // There is no SMS provider wired in. In development the verification code is
  // returned in the API response so the sign-in flow can be tried locally.
  // It is never returned when OTP_DEV_ECHO is false (the default in production).
  otpDevEcho: process.env.OTP_DEV_ECHO
    ? process.env.OTP_DEV_ECHO === 'true'
    : (process.env.NODE_ENV || 'development') !== 'production',
  otpTtlSeconds: 300,
  otpMaxAttempts: 5,
  // Minimum seconds between messages from one user in a slow-mode room.
  slowModeSeconds: 10,
};

if (!config.jwtSecret) {
  if (config.env === 'production') {
    throw new Error('JWT_SECRET must be set in production. See .env.example.');
  }
  // Development-only fallback so the demo runs out of the box.
  config.jwtSecret = 'development-only-insecure-secret';
  if (config.env !== 'test') {
    console.warn('[config] JWT_SECRET not set; using an insecure development fallback. Do not use in production.');
  }
}

module.exports = config;
