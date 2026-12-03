'use strict';

const { badRequest, forbidden, notFoundError, HttpError } = require('../lib/http');

function target(req) {
  const { db } = req.app.locals;
  if (req.params.id === 'me' || req.params.id === req.userId) throw badRequest('You cannot do that to yourself.');
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!user) throw notFoundError('User not found.');
  return user.id;
}

function social(db, me) {
  const col = (sql) => db.prepare(sql).all(me).map((x) => Object.values(x)[0]);
  return {
    friends: col('SELECT friend_id FROM friends WHERE user_id = ?'),
    friendRequests: col('SELECT from_id FROM friend_requests WHERE to_id = ?'),
    followers: col('SELECT follower_id FROM follows WHERE followee_id = ?'),
    following: col('SELECT followee_id FROM follows WHERE follower_id = ?'),
    blocked: col('SELECT blocked_id FROM blocks WHERE blocker_id = ?'),
  };
}

function isBlockedEitherWay(db, a, b) {
  return Boolean(db.prepare('SELECT 1 FROM blocks WHERE (blocker_id = ? AND blocked_id = ?) OR (blocker_id = ? AND blocked_id = ?)').get(a, b, b, a));
}

function notify(db, userId, type, fromId, text) {
  db.prepare('INSERT INTO notifications (user_id, type, from_user_id, text) VALUES (?, ?, ?, ?)').run(userId, type, fromId, text);
}

function makeFriends(db, a, b) {
  db.prepare('DELETE FROM friend_requests WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)').run(a, b, b, a);
  db.prepare('INSERT OR IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)').run(a, b);
  db.prepare('INSERT OR IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)').run(b, a);
}

function sendFriendRequest(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  if (isBlockedEitherWay(db, req.userId, other)) throw forbidden('You cannot send a request to this user.');
  if (db.prepare('SELECT 1 FROM friends WHERE user_id = ? AND friend_id = ?').get(req.userId, other)) {
    throw new HttpError(409, 'You are already friends.');
  }
  // If they already asked us, sending a request accepts theirs.
  if (db.prepare('SELECT 1 FROM friend_requests WHERE from_id = ? AND to_id = ?').get(other, req.userId)) {
    makeFriends(db, req.userId, other);
  } else if (!db.prepare('SELECT 1 FROM friend_requests WHERE from_id = ? AND to_id = ?').get(req.userId, other)) {
    db.prepare('INSERT INTO friend_requests (from_id, to_id) VALUES (?, ?)').run(req.userId, other);
    notify(db, other, 'friend_request', req.userId, 'أرسل لك طلب صداقة');
  }
  res.status(201).json(social(db, req.userId));
}

function acceptFriend(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  if (!db.prepare('SELECT 1 FROM friend_requests WHERE from_id = ? AND to_id = ?').get(other, req.userId)) {
    throw notFoundError('No pending request from that user.');
  }
  makeFriends(db, req.userId, other);
  res.json(social(db, req.userId));
}

function rejectFriend(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  db.prepare('DELETE FROM friend_requests WHERE from_id = ? AND to_id = ?').run(other, req.userId);
  res.json(social(db, req.userId));
}

function removeFriend(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  db.prepare('DELETE FROM friends WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)').run(req.userId, other, other, req.userId);
  res.json(social(db, req.userId));
}

function follow(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  if (isBlockedEitherWay(db, req.userId, other)) throw forbidden('You cannot follow this user.');
  const r = db.prepare('INSERT OR IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)').run(req.userId, other);
  if (r.changes > 0) notify(db, other, 'follow', req.userId, 'بدأ متابعتك');
  res.json(social(db, req.userId));
}

function unfollow(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  db.prepare('DELETE FROM follows WHERE follower_id = ? AND followee_id = ?').run(req.userId, other);
  res.json(social(db, req.userId));
}

function block(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  db.prepare('INSERT OR IGNORE INTO blocks (blocker_id, blocked_id) VALUES (?, ?)').run(req.userId, other);
  db.prepare('DELETE FROM friends WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)').run(req.userId, other, other, req.userId);
  db.prepare('DELETE FROM friend_requests WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)').run(req.userId, other, other, req.userId);
  db.prepare('DELETE FROM follows WHERE (follower_id = ? AND followee_id = ?) OR (follower_id = ? AND followee_id = ?)').run(req.userId, other, other, req.userId);
  res.json(social(db, req.userId));
}

function unblock(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  db.prepare('DELETE FROM blocks WHERE blocker_id = ? AND blocked_id = ?').run(req.userId, other);
  res.json(social(db, req.userId));
}

function report(req, res) {
  const { db } = req.app.locals;
  const other = target(req);
  const { reason, details } = req.body || {};
  if (typeof reason !== 'string' || !reason.trim() || reason.length > 100) throw badRequest('A reason is required.');
  db.prepare("INSERT INTO reports (reporter_id, target_type, target_id, reason, details) VALUES (?, 'user', ?, ?, ?)")
    .run(req.userId, other, reason.trim(), typeof details === 'string' ? details.slice(0, 500) : '');
  res.status(201).json({ reported: true });
}

module.exports = { sendFriendRequest, acceptFriend, rejectFriend, removeFriend, follow, unfollow, block, unblock, report, isBlockedEitherWay };
