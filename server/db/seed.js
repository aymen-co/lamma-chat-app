'use strict';

// Seed script. Always inserts the category list. With { withSampleData: true }
// (the default for `npm run seed`) it also inserts invented placeholder
// people, rooms and messages plus a demo account, so the app has something to
// show locally. Idempotent: safe to run repeatedly.

const config = require('../config');
const { openDatabase } = require('./connection');
const data = require('./seed-data.json');

function seedCategories(db) {
  const stmt = db.prepare(
    `INSERT INTO categories (id, name, emoji, sort_order) VALUES (?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, emoji = excluded.emoji, sort_order = excluded.sort_order`
  );
  data.categories.forEach((c, i) => stmt.run(c.id, c.name, c.emoji, i));
}

function seedPeople(db) {
  const stmt = db.prepare('INSERT OR IGNORE INTO users (id, name, username, bio, online) VALUES (?, ?, ?, ?, ?)');
  for (const p of data.people) stmt.run(p.id, p.name, p.username, p.bio, p.online ? 1 : 0);
}

function seedRooms(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM rooms').get().n > 0) return;
  const insertRoom = db.prepare(
    `INSERT INTO rooms (id, name, emoji, category_id, description, owner_id, is_live, is_voice, privacy,
       allow_images, allow_voice_msg, slow_mode, approval_to_join) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'public', ?, ?, ?, ?)`
  );
  const insertMember = db.prepare('INSERT OR IGNORE INTO room_members (room_id, user_id, role, speaking) VALUES (?, ?, ?, ?)');
  const insertMessage = db.prepare('INSERT INTO messages (room_id, user_id, type, text, time_label) VALUES (?, ?, ?, ?, ?)');
  const insertReaction = db.prepare('INSERT OR IGNORE INTO reactions (message_id, user_id, emoji) VALUES (?, ?, ?)');
  const reactors = data.people.map((p) => p.id);
  for (const r of data.rooms) {
    insertRoom.run(r.id, r.name, r.emoji, r.category, r.description, r.ownerId, r.isLive ? 1 : 0, r.isVoice ? 1 : 0,
      r.allowImages ? 1 : 0, r.allowVoiceMsg ? 1 : 0, r.slowMode ? 1 : 0, r.approvalToJoin ? 1 : 0);
    for (const p of r.participants) insertMember.run(r.id, p.userId, p.role, p.speaking ? 1 : 0);
    for (const m of r.messages) {
      const type = m.type === 'system' ? 'system' : 'text';
      const { lastInsertRowid } = insertMessage.run(r.id, m.userId || null, type, m.text, m.time || null);
      Object.entries(m.reactions || {}).forEach(([emoji, count]) => {
        reactors.slice(0, count).forEach((uid) => insertReaction.run(lastInsertRowid, uid, emoji));
      });
    }
  }
}

function seedDemoUser(db) {
  const d = data.demoUser;
  let user = db.prepare('SELECT id FROM users WHERE phone = ?').get(d.phone);
  if (user) return;
  db.prepare('INSERT INTO users (id, phone, name, username, bio, interests) VALUES (?, ?, ?, ?, ?, ?)')
    .run('usr_demo', d.phone, d.name, d.username, d.bio, JSON.stringify(d.interests));
  user = { id: 'usr_demo' };
  const s = data.demoSocial;
  for (const roomId of s.joinedRooms) {
    db.prepare("INSERT OR IGNORE INTO room_members (room_id, user_id, role) VALUES (?, ?, 'member')").run(roomId, user.id);
  }
  for (const f of s.friends) {
    db.prepare('INSERT OR IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)').run(user.id, f);
    db.prepare('INSERT OR IGNORE INTO friends (user_id, friend_id) VALUES (?, ?)').run(f, user.id);
  }
  for (const f of s.friendRequests) db.prepare('INSERT OR IGNORE INTO friend_requests (from_id, to_id) VALUES (?, ?)').run(f, user.id);
  for (const f of s.followers) db.prepare('INSERT OR IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)').run(f, user.id);
  for (const f of s.following) db.prepare('INSERT OR IGNORE INTO follows (follower_id, followee_id) VALUES (?, ?)').run(user.id, f);

  data.conversations.forEach((c, i) => {
    const id = `c_demo${i + 1}`;
    const [a, b] = [user.id, c.userId].sort();
    db.prepare('INSERT INTO conversations (id, user_a, user_b) VALUES (?, ?, ?)').run(id, a, b);
    let lastRead = 0;
    const msgs = c.messages.slice();
    msgs.forEach((m, idx) => {
      const sender = m.from === 'me' ? user.id : c.userId;
      const { lastInsertRowid } = db
        .prepare('INSERT INTO dm_messages (conversation_id, sender_id, text, time_label) VALUES (?, ?, ?, ?)')
        .run(id, sender, m.text, m.time);
      // The last `unread` incoming messages stay unread.
      if (idx < msgs.length - c.unread || m.from === 'me') lastRead = Number(lastInsertRowid);
    });
    db.prepare('INSERT INTO dm_reads (conversation_id, user_id, last_read_id) VALUES (?, ?, ?)').run(id, user.id, lastRead);
  });
  const insertNotif = db.prepare(
    'INSERT INTO notifications (user_id, type, from_user_id, room_id, text, time_label, is_read) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  [...data.notifications].reverse().forEach((n) =>
    insertNotif.run(user.id, n.type, n.userId || null, n.roomId || null, n.text, n.time, n.read ? 1 : 0)
  );
}

function seed(db, { withSampleData = true } = {}) {
  seedCategories(db);
  if (withSampleData) {
    seedPeople(db);
    seedRooms(db);
    seedDemoUser(db);
  }
}

module.exports = { seed };

if (require.main === module) {
  const db = openDatabase(config.dbPath);
  seed(db);
  console.log(`Seeded ${config.dbPath}`);
  console.log(`Demo sign-in: ${data.demoUser.phone} (request a code; in development it is returned by the API).`);
}
