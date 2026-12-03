'use strict';

const bcrypt = require('bcryptjs');
const config = require('../config');
const { badRequest, forbidden, notFoundError, HttpError } = require('../lib/http');
const { parseRef, newId } = require('../lib/ids');
const { validateRoomName, validateMessageText, validateEmoji } = require('../middleware/validate');
const { serializeRoom, isMember, visibleRoomIds } = require('../lib/serialize');

const MANAGE_ROLES = ['owner', 'admin'];
const MODERATE_ROLES = ['owner', 'admin', 'moderator'];
const ASSIGNABLE_ROLES = ['admin', 'moderator', 'member', 'guest'];

function getRoomOr404(db, id) {
  const room = db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);
  if (!room) throw notFoundError('Room not found.');
  return room;
}

function roleOf(db, roomId, userId) {
  const m = db.prepare('SELECT role FROM room_members WHERE room_id = ? AND user_id = ?').get(roomId, userId);
  return m ? m.role : null;
}

// Private rooms are only visible to their members.
function getVisibleRoom(db, id, userId) {
  const room = getRoomOr404(db, id);
  if (room.privacy === 'private' && !isMember(db, id, userId)) throw notFoundError('Room not found.');
  return room;
}

function resolveUser(param, viewerId) {
  return param === 'me' ? viewerId : param;
}

function addSystemMessage(db, roomId, text) {
  db.prepare("INSERT INTO messages (room_id, user_id, type, text) VALUES (?, NULL, 'system', ?)").run(roomId, text);
}

function boolOf(value, fallback) {
  return value === undefined ? fallback : value ? 1 : 0;
}

function sendRoom(res, db, roomId, userId, status = 200) {
  res.status(status).json({ room: serializeRoom(db, roomId, userId) });
}

function list(req, res) {
  const { db } = req.app.locals;
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const category = typeof req.query.category === 'string' ? req.query.category : '';
  let rooms = visibleRoomIds(db, req.userId).map((id) => serializeRoom(db, id, req.userId));
  if (category) rooms = rooms.filter((r) => r.category === category);
  if (q) rooms = rooms.filter((r) => r.name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));
  res.json({ rooms });
}

function get(req, res) {
  const { db } = req.app.locals;
  getVisibleRoom(db, req.params.id, req.userId);
  sendRoom(res, db, req.params.id, req.userId);
}

function create(req, res) {
  const { db } = req.app.locals;
  const b = req.body || {};
  const nameError = validateRoomName(b.name);
  if (nameError) throw badRequest(nameError);
  const category = b.category || 'general';
  if (!db.prepare('SELECT 1 FROM categories WHERE id = ?').get(category)) throw badRequest('Unknown category.');
  const privacy = b.privacy === 'private' ? 'private' : 'public';
  let passwordHash = null;
  if (privacy === 'private') {
    if (typeof b.password !== 'string' || b.password.length < 4 || b.password.length > 64) {
      throw badRequest('Private rooms need a password of 4-64 characters.');
    }
    passwordHash = bcrypt.hashSync(b.password, 10);
  }
  const description = typeof b.description === 'string' ? b.description.slice(0, 300) : '';
  const emoji = typeof b.emoji === 'string' && b.emoji.length <= 16 && b.emoji ? b.emoji : '💬';
  const id = newId('r');
  db.prepare(
    `INSERT INTO rooms (id, name, emoji, category_id, description, owner_id, is_voice, privacy, password_hash,
       allow_images, allow_voice_msg, slow_mode, approval_to_join)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id, b.name.trim(), emoji, category, description, req.userId, boolOf(b.allowVoice ?? b.isVoice, 0), privacy, passwordHash,
    boolOf(b.allowImages, 1), boolOf(b.allowVoiceMsg, 1), boolOf(b.slowMode, 0), boolOf(b.approvalToJoin, 0)
  );
  db.prepare("INSERT INTO room_members (room_id, user_id, role) VALUES (?, ?, 'owner')").run(id, req.userId);
  addSystemMessage(db, id, 'تم إنشاء الغرفة 🎉');
  sendRoom(res, db, id, req.userId, 201);
}

function update(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  if (!MANAGE_ROLES.includes(roleOf(db, room.id, req.userId))) throw forbidden('Only the owner or an admin can change room settings.');
  const b = req.body || {};
  const next = {
    name: room.name, description: room.description, privacy: room.privacy, passwordHash: room.password_hash,
    allowImages: room.allow_images, allowVoiceMsg: room.allow_voice_msg, slowMode: room.slow_mode, approval: room.approval_to_join,
  };
  if (b.name !== undefined) {
    const e = validateRoomName(b.name);
    if (e) throw badRequest(e);
    next.name = b.name.trim();
  }
  if (b.description !== undefined) {
    if (typeof b.description !== 'string' || b.description.length > 300) throw badRequest('Description must be text up to 300 characters.');
    next.description = b.description;
  }
  if (b.privacy !== undefined) {
    if (!['public', 'private'].includes(b.privacy)) throw badRequest('Privacy must be "public" or "private".');
    next.privacy = b.privacy;
  }
  if (typeof b.password === 'string' && b.password.length > 0) {
    if (b.password.length < 4 || b.password.length > 64) throw badRequest('Room password must be 4-64 characters.');
    next.passwordHash = bcrypt.hashSync(b.password, 10);
  }
  if (next.privacy === 'public') next.passwordHash = null;
  if (next.privacy === 'private' && !next.passwordHash) throw badRequest('Private rooms need a password.');
  next.allowImages = boolOf(b.allowImages, next.allowImages);
  next.allowVoiceMsg = boolOf(b.allowVoiceMsg, next.allowVoiceMsg);
  next.slowMode = boolOf(b.slowMode, next.slowMode);
  next.approval = boolOf(b.approvalToJoin, next.approval);
  db.prepare(
    `UPDATE rooms SET name = ?, description = ?, privacy = ?, password_hash = ?, allow_images = ?,
       allow_voice_msg = ?, slow_mode = ?, approval_to_join = ? WHERE id = ?`
  ).run(next.name, next.description, next.privacy, next.passwordHash, next.allowImages, next.allowVoiceMsg, next.slowMode, next.approval, room.id);
  sendRoom(res, db, room.id, req.userId);
}

function remove(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  if (room.owner_id !== req.userId) throw forbidden('Only the owner can delete a room.');
  db.prepare('DELETE FROM rooms WHERE id = ?').run(room.id);
  res.json({ deleted: true });
}

function join(req, res) {
  const { db } = req.app.locals;
  const room = getRoomOr404(db, req.params.id);
  if (!isMember(db, room.id, req.userId)) {
    if (room.privacy === 'private') {
      const pw = (req.body || {}).password;
      if (typeof pw !== 'string' || !room.password_hash || !bcrypt.compareSync(pw, room.password_hash)) {
        // Same answer for "no such private room" and "wrong password".
        throw forbidden('Incorrect room password.');
      }
    }
    db.prepare("INSERT INTO room_members (room_id, user_id, role) VALUES (?, ?, 'member')").run(room.id, req.userId);
    const me = db.prepare('SELECT name FROM users WHERE id = ?').get(req.userId);
    addSystemMessage(db, room.id, `انضم ${me.name} إلى الغرفة`);
  }
  sendRoom(res, db, room.id, req.userId);
}

function leave(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  if (room.owner_id === req.userId) throw badRequest('The owner cannot leave the room. Delete it instead.');
  db.prepare('DELETE FROM room_members WHERE room_id = ? AND user_id = ?').run(room.id, req.userId);
  res.json({ left: true });
}

function postMessage(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  const role = roleOf(db, room.id, req.userId);
  if (!role) throw forbidden('Join the room to send messages.');
  if (role === 'guest') throw forbidden('Guests cannot send messages.');
  const { text, replyTo } = req.body || {};
  const e = validateMessageText(text);
  if (e) throw badRequest(e);

  if (room.slow_mode && !MODERATE_ROLES.includes(role)) {
    const last = db
      .prepare("SELECT created_at FROM messages WHERE room_id = ? AND user_id = ? AND type = 'text' ORDER BY id DESC LIMIT 1")
      .get(room.id, req.userId);
    if (last && Date.now() - new Date(last.created_at).getTime() < config.slowModeSeconds * 1000) {
      throw new HttpError(429, `Slow mode is on. Wait ${config.slowModeSeconds} seconds between messages.`);
    }
  }
  let replyId = null;
  if (replyTo && replyTo.id) {
    replyId = parseRef('m', replyTo.id);
    const parent = db.prepare('SELECT 1 FROM messages WHERE id = ? AND room_id = ?').get(replyId, room.id);
    if (!parent) throw badRequest('The message you are replying to is not in this room.');
  }
  db.prepare("INSERT INTO messages (room_id, user_id, type, text, reply_to) VALUES (?, ?, 'text', ?, ?)")
    .run(room.id, req.userId, text.trim(), replyId);
  sendRoom(res, db, room.id, req.userId, 201);
}

function getMessage(db, room, ref) {
  const id = parseRef('m', ref);
  const msg = db.prepare('SELECT * FROM messages WHERE id = ? AND room_id = ?').get(id, room.id);
  if (!msg) throw notFoundError('Message not found.');
  return msg;
}

function deleteMessage(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  const msg = getMessage(db, room, req.params.messageId);
  const role = roleOf(db, room.id, req.userId);
  if (msg.user_id !== req.userId && !MODERATE_ROLES.includes(role)) throw forbidden('You can only delete your own messages.');
  if (room.pinned_message_id === msg.id) db.prepare('UPDATE rooms SET pinned_message_id = NULL WHERE id = ?').run(room.id);
  db.prepare('UPDATE messages SET reply_to = NULL WHERE reply_to = ?').run(msg.id);
  db.prepare('DELETE FROM messages WHERE id = ?').run(msg.id);
  sendRoom(res, db, room.id, req.userId);
}

// Toggles the caller's reaction: a second call with the same emoji removes it.
function react(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  if (!isMember(db, room.id, req.userId)) throw forbidden('Join the room to react.');
  const msg = getMessage(db, room, req.params.messageId);
  const emoji = (req.body || {}).emoji;
  const e = validateEmoji(emoji);
  if (e) throw badRequest(e);
  const existing = db.prepare('SELECT 1 FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?').get(msg.id, req.userId, emoji);
  if (existing) {
    db.prepare('DELETE FROM reactions WHERE message_id = ? AND user_id = ? AND emoji = ?').run(msg.id, req.userId, emoji);
  } else {
    db.prepare('INSERT INTO reactions (message_id, user_id, emoji) VALUES (?, ?, ?)').run(msg.id, req.userId, emoji);
    if (msg.user_id && msg.user_id !== req.userId) {
      db.prepare("INSERT INTO notifications (user_id, type, from_user_id, room_id, text) VALUES (?, 'reaction', ?, ?, ?)")
        .run(msg.user_id, req.userId, room.id, `تفاعل مع رسالتك بـ ${emoji}`);
    }
  }
  sendRoom(res, db, room.id, req.userId);
}

function pin(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  if (!MODERATE_ROLES.includes(roleOf(db, room.id, req.userId))) throw forbidden('Only the owner, admins and moderators can pin messages.');
  const ref = (req.body || {}).messageId;
  let pinned = null;
  if (ref) pinned = getMessage(db, room, ref).id;
  db.prepare('UPDATE rooms SET pinned_message_id = ? WHERE id = ?').run(pinned, room.id);
  sendRoom(res, db, room.id, req.userId);
}

function changeRole(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  const callerRole = roleOf(db, room.id, req.userId);
  if (!MANAGE_ROLES.includes(callerRole)) throw forbidden('Only the owner or an admin can change roles.');
  const targetId = resolveUser(req.params.userId, req.userId);
  const targetRole = roleOf(db, room.id, targetId);
  if (!targetRole) throw notFoundError('That user is not in the room.');
  const newRole = (req.body || {}).role;
  if (!ASSIGNABLE_ROLES.includes(newRole)) throw badRequest(`Role must be one of: ${ASSIGNABLE_ROLES.join(', ')}.`);
  if (targetRole === 'owner') throw forbidden("The owner's role cannot be changed.");
  if ((targetRole === 'admin' || newRole === 'admin') && callerRole !== 'owner') throw forbidden('Only the owner can add or change admins.');
  db.prepare('UPDATE room_members SET role = ? WHERE room_id = ? AND user_id = ?').run(newRole, room.id, targetId);
  sendRoom(res, db, room.id, req.userId);
}

function removeParticipant(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  const callerRole = roleOf(db, room.id, req.userId);
  if (!MANAGE_ROLES.includes(callerRole)) throw forbidden('Only the owner or an admin can remove people.');
  const targetId = resolveUser(req.params.userId, req.userId);
  const targetRole = roleOf(db, room.id, targetId);
  if (!targetRole) throw notFoundError('That user is not in the room.');
  if (targetRole === 'owner') throw forbidden('The owner cannot be removed.');
  if (targetRole === 'admin' && callerRole !== 'owner') throw forbidden('Only the owner can remove an admin.');
  db.prepare('DELETE FROM room_members WHERE room_id = ? AND user_id = ?').run(room.id, targetId);
  sendRoom(res, db, room.id, req.userId);
}

function report(req, res) {
  const { db } = req.app.locals;
  const room = getVisibleRoom(db, req.params.id, req.userId);
  const { reason, details } = req.body || {};
  if (typeof reason !== 'string' || !reason.trim() || reason.length > 100) throw badRequest('A reason is required.');
  db.prepare("INSERT INTO reports (reporter_id, target_type, target_id, reason, details) VALUES (?, 'room', ?, ?, ?)")
    .run(req.userId, room.id, reason.trim(), typeof details === 'string' ? details.slice(0, 500) : '');
  res.status(201).json({ reported: true });
}

module.exports = { list, get, create, update, remove, join, leave, postMessage, deleteMessage, react, pin, changeRole, removeParticipant, report };
