'use strict';

const { badRequest, HttpError } = require('../lib/http');
const { validateName, validateUsername, validateBio } = require('../middleware/validate');
const { serializeMe, loadBootstrap } = require('../lib/serialize');

function bootstrap(req, res) {
  res.json(loadBootstrap(req.app.locals.db, req.userId));
}

function getMe(req, res) {
  const db = req.app.locals.db;
  res.json({ me: serializeMe(db, db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)) });
}

function updateMe(req, res) {
  const db = req.app.locals.db;
  const body = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  const next = { name: user.name, username: user.username, bio: user.bio, interests: user.interests };

  if (body.name !== undefined) {
    const e = validateName(body.name);
    if (e) throw badRequest(e);
    next.name = body.name.trim();
  }
  if (body.username !== undefined) {
    const e = validateUsername(body.username);
    if (e) throw badRequest(e);
    const taken = db.prepare('SELECT id FROM users WHERE username = ? AND id != ?').get(body.username, req.userId);
    if (taken) throw new HttpError(409, 'That username is already taken.');
    next.username = body.username;
  }
  if (body.bio !== undefined) {
    const e = validateBio(body.bio);
    if (e) throw badRequest(e);
    next.bio = body.bio;
  }
  if (body.interests !== undefined) {
    if (!Array.isArray(body.interests) || body.interests.length > 20) throw badRequest('Interests must be a list of category ids.');
    const known = new Set(db.prepare('SELECT id FROM categories').all().map((c) => c.id));
    if (!body.interests.every((i) => known.has(i))) throw badRequest('Unknown category in interests.');
    next.interests = JSON.stringify([...new Set(body.interests)]);
  }

  db.prepare('UPDATE users SET name = ?, username = ?, bio = ?, interests = ? WHERE id = ?')
    .run(next.name, next.username, next.bio, next.interests, req.userId);
  res.json({ me: serializeMe(db, db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)) });
}

module.exports = { bootstrap, getMe, updateMe };
