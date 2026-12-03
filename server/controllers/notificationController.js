'use strict';

const { notFoundError } = require('../lib/http');
const { parseRef } = require('../lib/ids');

function readAll(req, res) {
  const r = req.app.locals.db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.userId);
  res.json({ updated: Number(r.changes) });
}

function readOne(req, res) {
  const id = parseRef('n', req.params.id);
  const r = req.app.locals.db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(id, req.userId);
  if (r.changes === 0) throw notFoundError('Notification not found.');
  res.json({ read: true });
}

module.exports = { readAll, readOne };
