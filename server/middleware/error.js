'use strict';

const { HttpError } = require('../lib/http');

function notFound(req, res) {
  res.status(404).json({ error: 'Not found.' });
}

// Known HttpErrors are returned as-is. Malformed JSON is a 400. Anything else
// becomes a generic 500 so internals never leak to clients.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body.' });
  console.error('[error]', err);
  return res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { notFound, errorHandler };
