'use strict';

// Express app factory. Kept separate from the listener so tests can start
// the app on an ephemeral port with an in-memory database.

const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/error');

function createApp(db) {
  const app = express();
  app.locals.db = db;

  app.use(cors());
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', require('./routes'));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
