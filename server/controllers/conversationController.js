'use strict';

const { badRequest, forbidden, notFoundError } = require('../lib/http');
const { newId } = require('../lib/ids');
const { validateMessageText } = require('../middleware/validate');
const { serializeConversation } = require('../lib/serialize');
const { isBlockedEitherWay } = require('./userController');

function getMine(db, id, userId) {
  const conv = db.prepare('SELECT * FROM conversations WHERE id = ? AND (user_a = ? OR user_b = ?)').get(id, userId, userId);
  if (!conv) throw notFoundError('Conversation not found.');
  return conv;
}

function markRead(db, convId, userId) {
  const last = db.prepare('SELECT COALESCE(MAX(id), 0) AS id FROM dm_messages WHERE conversation_id = ?').get(convId).id;
  db.prepare(
    `INSERT INTO dm_reads (conversation_id, user_id, last_read_id) VALUES (?, ?, ?)
     ON CONFLICT(conversation_id, user_id) DO UPDATE SET last_read_id = excluded.last_read_id`
  ).run(convId, userId, last);
}

// Get-or-create the one-to-one conversation with another user.
function open(req, res) {
  const { db } = req.app.locals;
  const otherId = (req.body || {}).userId;
  if (typeof otherId !== 'string' || otherId === 'me' || otherId === req.userId) throw badRequest('Pick another user to message.');
  if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(otherId)) throw notFoundError('User not found.');
  if (isBlockedEitherWay(db, req.userId, otherId)) throw forbidden('You cannot message this user.');
  const [a, b] = [req.userId, otherId].sort();
  let conv = db.prepare('SELECT * FROM conversations WHERE user_a = ? AND user_b = ?').get(a, b);
  let status = 200;
  if (!conv) {
    const id = newId('c');
    db.prepare('INSERT INTO conversations (id, user_a, user_b) VALUES (?, ?, ?)').run(id, a, b);
    conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id);
    status = 201;
  }
  res.status(status).json({ conversation: serializeConversation(db, conv, req.userId) });
}

function send(req, res) {
  const { db } = req.app.locals;
  const conv = getMine(db, req.params.id, req.userId);
  const otherId = conv.user_a === req.userId ? conv.user_b : conv.user_a;
  if (isBlockedEitherWay(db, req.userId, otherId)) throw forbidden('You cannot message this user.');
  const { text } = req.body || {};
  const e = validateMessageText(text);
  if (e) throw badRequest(e);
  db.prepare('INSERT INTO dm_messages (conversation_id, sender_id, text) VALUES (?, ?, ?)').run(conv.id, req.userId, text.trim());
  markRead(db, conv.id, req.userId);
  res.status(201).json({ conversation: serializeConversation(db, conv, req.userId) });
}

function read(req, res) {
  const { db } = req.app.locals;
  const conv = getMine(db, req.params.id, req.userId);
  markRead(db, conv.id, req.userId);
  res.json({ conversation: serializeConversation(db, conv, req.userId) });
}

module.exports = { open, send, read };
