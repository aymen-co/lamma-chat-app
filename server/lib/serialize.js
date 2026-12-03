'use strict';

// Turns database rows into the JSON shapes the front-end uses. The signed-in
// user is always exposed as the id "me", so the client never needs to know its
// own database id, and every other user keeps their real id.

const config = require('../config');
const { timeLabel } = require('./time');

const tl = (iso) => timeLabel(iso, { timeZone: config.timezone });
const asMe = (id, viewerId) => (id === viewerId ? 'me' : id);

function parseJsonArray(text) {
  try {
    const v = JSON.parse(text);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function serializePerson(row, viewerId) {
  return {
    id: asMe(row.id, viewerId),
    name: row.name,
    username: row.username || '',
    bio: row.bio,
    online: Boolean(row.online),
  };
}

function serializeMe(db, row) {
  const friends = db.prepare('SELECT COUNT(*) AS n FROM friends WHERE user_id = ?').get(row.id).n;
  const followers = db.prepare('SELECT COUNT(*) AS n FROM follows WHERE followee_id = ?').get(row.id).n;
  return {
    id: 'me',
    name: row.name,
    username: row.username || '',
    bio: row.bio,
    phone: row.phone,
    interests: parseJsonArray(row.interests),
    friends,
    followers,
  };
}

const ROLE_ORDER = "CASE role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 WHEN 'moderator' THEN 2 WHEN 'member' THEN 3 ELSE 4 END";
const MESSAGE_LIMIT = 100;

function loadMessages(db, roomId, viewerId) {
  // Last MESSAGE_LIMIT messages, oldest first.
  const rows = db
    .prepare('SELECT * FROM (SELECT * FROM messages WHERE room_id = ? ORDER BY id DESC LIMIT ?) ORDER BY id ASC')
    .all(roomId, MESSAGE_LIMIT);
  if (rows.length === 0) return [];
  const ids = rows.map((m) => m.id);
  const marks = ids.map(() => '?').join(',');
  const counts = db
    .prepare(`SELECT message_id, emoji, COUNT(*) AS n FROM reactions WHERE message_id IN (${marks}) GROUP BY message_id, emoji`)
    .all(...ids);
  const byMessage = new Map();
  for (const c of counts) {
    if (!byMessage.has(c.message_id)) byMessage.set(c.message_id, {});
    byMessage.get(c.message_id)[c.emoji] = c.n;
  }
  const getMsg = db.prepare(
    'SELECT m.id, m.text, m.user_id, u.name FROM messages m LEFT JOIN users u ON u.id = m.user_id WHERE m.id = ?'
  );
  return rows.map((m) => {
    const out = { id: `m${m.id}`, userId: asMe(m.user_id, viewerId), text: m.text, time: m.time_label || tl(m.created_at) };
    if (m.type === 'system') {
      out.type = 'system';
      delete out.userId;
    }
    const reactions = byMessage.get(m.id);
    if (reactions) out.reactions = reactions;
    if (m.reply_to) {
      const parent = getMsg.get(m.reply_to);
      if (parent) out.replyTo = { id: `m${parent.id}`, text: parent.text, name: parent.name || '' };
    }
    return out;
  });
}

function serializeRoom(db, roomId, viewerId) {
  const r = db.prepare('SELECT * FROM rooms WHERE id = ?').get(roomId);
  if (!r) return null;
  const participants = db
    .prepare(`SELECT user_id, role, speaking FROM room_members WHERE room_id = ? ORDER BY ${ROLE_ORDER}, joined_at, rowid`)
    .all(roomId)
    .map((p) => ({ userId: asMe(p.user_id, viewerId), role: p.role, speaking: Boolean(p.speaking) }));
  return {
    id: r.id,
    name: r.name,
    emoji: r.emoji,
    category: r.category_id,
    description: r.description,
    ownerId: asMe(r.owner_id, viewerId),
    members: participants.length,
    isLive: Boolean(r.is_live),
    isVoice: Boolean(r.is_voice),
    privacy: r.privacy,
    password: '', // never sent to clients
    hasPassword: Boolean(r.password_hash),
    allowImages: Boolean(r.allow_images),
    allowVoiceMsg: Boolean(r.allow_voice_msg),
    slowMode: Boolean(r.slow_mode),
    approvalToJoin: Boolean(r.approval_to_join),
    pinnedId: r.pinned_message_id ? `m${r.pinned_message_id}` : null,
    participants,
    messages: loadMessages(db, roomId, viewerId),
  };
}

function isMember(db, roomId, userId) {
  return Boolean(db.prepare('SELECT 1 FROM room_members WHERE room_id = ? AND user_id = ?').get(roomId, userId));
}

// Rooms the viewer may see: every public room plus private rooms they belong to.
function visibleRoomIds(db, viewerId) {
  return db
    .prepare(
      `SELECT r.id FROM rooms r
       WHERE r.privacy = 'public'
          OR EXISTS (SELECT 1 FROM room_members m WHERE m.room_id = r.id AND m.user_id = ?)
       ORDER BY r.created_at DESC, r.rowid DESC`
    )
    .all(viewerId)
    .map((x) => x.id);
}

function serializeConversation(db, conv, viewerId) {
  const otherId = conv.user_a === viewerId ? conv.user_b : conv.user_a;
  const read = db.prepare('SELECT last_read_id FROM dm_reads WHERE conversation_id = ? AND user_id = ?').get(conv.id, viewerId);
  const lastRead = read ? read.last_read_id : 0;
  const messages = db.prepare('SELECT * FROM dm_messages WHERE conversation_id = ? ORDER BY id ASC').all(conv.id);
  const unread = messages.filter((m) => m.sender_id !== viewerId && m.id > lastRead).length;
  return {
    id: conv.id,
    userId: asMe(otherId, viewerId),
    messages: messages.map((m) => ({
      id: `d${m.id}`,
      from: m.sender_id === viewerId ? 'me' : 'them',
      text: m.text,
      time: m.time_label || tl(m.created_at),
    })),
    unread,
  };
}

function serializeNotification(n, viewerId) {
  const out = { id: `n${n.id}`, type: n.type, text: n.text, time: n.time_label || tl(n.created_at), read: Boolean(n.is_read) };
  if (n.from_user_id) out.userId = asMe(n.from_user_id, viewerId);
  if (n.room_id) out.roomId = n.room_id;
  return out;
}

function loadBootstrap(db, viewerId) {
  const meRow = db.prepare('SELECT * FROM users WHERE id = ?').get(viewerId);
  const blockedIds = db.prepare('SELECT blocked_id FROM blocks WHERE blocker_id = ?').all(viewerId).map((x) => x.blocked_id);
  const people = db
    .prepare('SELECT * FROM users WHERE id != ? AND username IS NOT NULL ORDER BY created_at, rowid')
    .all(viewerId)
    .map((u) => serializePerson(u, viewerId));
  const roomIds = visibleRoomIds(db, viewerId);
  const rooms = roomIds.map((id) => serializeRoom(db, id, viewerId));
  const myRoomIds = db
    .prepare('SELECT room_id FROM room_members WHERE user_id = ? ORDER BY joined_at DESC, rowid DESC')
    .all(viewerId)
    .map((x) => x.room_id);
  const conversations = db
    .prepare('SELECT * FROM conversations WHERE user_a = ? OR user_b = ? ORDER BY created_at DESC, rowid DESC')
    .all(viewerId, viewerId)
    .map((c) => serializeConversation(db, c, viewerId));
  const notifications = db
    .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 100')
    .all(viewerId)
    .map((n) => serializeNotification(n, viewerId));
  const col = (sql, ...args) => db.prepare(sql).all(...args).map((x) => Object.values(x)[0]);
  return {
    me: serializeMe(db, meRow),
    people,
    rooms,
    myRoomIds,
    conversations,
    notifications,
    friends: col('SELECT friend_id FROM friends WHERE user_id = ?', viewerId),
    friendRequests: col('SELECT from_id FROM friend_requests WHERE to_id = ?', viewerId),
    followers: col('SELECT follower_id FROM follows WHERE followee_id = ?', viewerId),
    following: col('SELECT followee_id FROM follows WHERE follower_id = ?', viewerId),
    blocked: blockedIds,
  };
}

module.exports = {
  tl, asMe, serializePerson, serializeMe, serializeRoom, serializeConversation, serializeNotification,
  loadBootstrap, isMember, visibleRoomIds,
};
