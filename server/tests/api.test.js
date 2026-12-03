'use strict';

// End-to-end API tests against a real server instance on an ephemeral port,
// backed by an in-memory SQLite database. Run with: npm test

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';

const { openDatabase } = require('../db/connection');
const { seed } = require('../db/seed');
const { createApp } = require('../app');

let server;
let base;
let db;

before(async () => {
  db = openDatabase(':memory:');
  seed(db); // categories + invented sample people and rooms
  const app = createApp(db);
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => {
  server.close();
  db.close();
});

async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}

// Full sign-in: request a code, verify it, finish the profile.
async function signUp(phone, username, name = 'Test User') {
  const otp = await api('/auth/request-otp', { method: 'POST', body: { phone } });
  const verified = await api('/auth/verify-otp', { method: 'POST', body: { phone, code: otp.body.devCode } });
  const token = verified.body.token;
  await api('/me', { method: 'PUT', token, body: { name, username } });
  const boot = await api('/bootstrap', { token });
  return { token, boot: boot.body };
}

// Looks up a real user id (not "me") by username through another user's directory.
async function idOf(viewerToken, username) {
  const { body } = await api('/bootstrap', { token: viewerToken });
  return body.people.find((p) => p.username === username).id;
}

let alice;
let bob;

test('health check and categories are public', async () => {
  assert.equal((await api('/health')).body.status, 'ok');
  const { status, body } = await api('/categories');
  assert.equal(status, 200);
  assert.equal(body.categories.length, 14);
  assert.equal(body.categories[0].id, 'general');
});

test('protected routes require a valid token', async () => {
  assert.equal((await api('/bootstrap')).status, 401);
  assert.equal((await api('/rooms', { token: 'garbage' })).status, 401);
});

test('OTP: validates input, rejects wrong codes, accepts the right one once', async () => {
  assert.equal((await api('/auth/request-otp', { method: 'POST', body: { phone: '12' } })).status, 400);
  const phone = '+201555000001';
  const otp = await api('/auth/request-otp', { method: 'POST', body: { phone } });
  assert.equal(otp.status, 200);
  assert.match(otp.body.devCode, /^\d{4}$/);
  const wrong = otp.body.devCode === '0000' ? '1111' : '0000';
  assert.equal((await api('/auth/verify-otp', { method: 'POST', body: { phone, code: wrong } })).status, 401);
  const ok = await api('/auth/verify-otp', { method: 'POST', body: { phone, code: otp.body.devCode } });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  assert.equal(ok.body.needsProfile, true);
  assert.equal(ok.body.user.id, 'me');
  // The code is single use.
  assert.equal((await api('/auth/verify-otp', { method: 'POST', body: { phone, code: otp.body.devCode } })).status, 401);
});

test('OTP: too many wrong attempts locks the code', async () => {
  const phone = '+201555000002';
  const otp = await api('/auth/request-otp', { method: 'POST', body: { phone } });
  const wrong = otp.body.devCode === '0000' ? '1111' : '0000';
  for (let i = 0; i < 5; i++) await api('/auth/verify-otp', { method: 'POST', body: { phone, code: wrong } });
  const locked = await api('/auth/verify-otp', { method: 'POST', body: { phone, code: otp.body.devCode } });
  assert.equal(locked.status, 429);
});

test('profile: username rules and uniqueness', async () => {
  alice = await signUp('+201555100001', 'alice_t', 'Alice Test');
  bob = await signUp('+201555100002', 'bob_t', 'Bob Test');
  assert.equal(alice.boot.me.username, 'alice_t');
  assert.equal(alice.boot.me.name, 'Alice Test');
  assert.equal((await api('/me', { method: 'PUT', token: bob.token, body: { username: 'Bad Name' } })).status, 400);
  assert.equal((await api('/me', { method: 'PUT', token: bob.token, body: { username: 'alice_t' } })).status, 409);
  const upd = await api('/me', { method: 'PUT', token: bob.token, body: { bio: 'hello', interests: ['games', 'tech', 'music'] } });
  assert.equal(upd.status, 200);
  assert.deepEqual(upd.body.me.interests, ['games', 'tech', 'music']);
  assert.equal((await api('/me', { method: 'PUT', token: bob.token, body: { interests: ['nope'] } })).status, 400);
});

test('bootstrap returns sample rooms, people and an empty personal state for a new user', async () => {
  const { boot } = alice;
  assert.equal(boot.rooms.length, 10);
  assert.ok(boot.people.length >= 10);
  assert.deepEqual(boot.myRoomIds, []);
  assert.deepEqual(boot.friends, []);
  assert.ok(!JSON.stringify(boot).includes('phone":"+201555100002'), 'other users phone numbers are never exposed');
});

let roomId;

test('rooms: create, validate, join, post, reply', async () => {
  assert.equal((await api('/rooms', { method: 'POST', token: alice.token, body: { name: 'x' } })).status, 400);
  const created = await api('/rooms', {
    method: 'POST', token: alice.token,
    body: { name: 'غرفة الاختبار', category: 'tech', description: 'room for tests', emoji: '💻' },
  });
  assert.equal(created.status, 201);
  roomId = created.body.room.id;
  assert.equal(created.body.room.ownerId, 'me');
  assert.equal(created.body.room.participants[0].role, 'owner');
  assert.equal(created.body.room.members, 1);

  // Bob sees it (public) but cannot post until he joins.
  const seen = await api(`/rooms/${roomId}`, { token: bob.token });
  assert.equal(seen.status, 200);
  assert.notEqual(seen.body.room.ownerId, 'me');
  assert.equal((await api(`/rooms/${roomId}/messages`, { method: 'POST', token: bob.token, body: { text: 'hi' } })).status, 403);
  const joined = await api(`/rooms/${roomId}/join`, { method: 'POST', token: bob.token });
  assert.equal(joined.status, 200);
  assert.equal(joined.body.room.members, 2);

  const first = await api(`/rooms/${roomId}/messages`, { method: 'POST', token: alice.token, body: { text: 'welcome' } });
  assert.equal(first.status, 201);
  const msg = first.body.room.messages.find((m) => m.text === 'welcome');
  assert.equal(msg.userId, 'me');
  const reply = await api(`/rooms/${roomId}/messages`, {
    method: 'POST', token: bob.token, body: { text: 'thanks', replyTo: { id: msg.id } },
  });
  const replied = reply.body.room.messages.find((m) => m.text === 'thanks');
  assert.equal(replied.replyTo.text, 'welcome');
  assert.equal(replied.replyTo.name, 'Alice Test');
  assert.equal((await api(`/rooms/${roomId}/messages`, { method: 'POST', token: bob.token, body: { text: '   ' } })).status, 400);
});

test('rooms: reactions toggle and notify the author', async () => {
  const { body } = await api(`/rooms/${roomId}`, { token: bob.token });
  const msg = body.room.messages.find((m) => m.text === 'welcome');
  const r1 = await api(`/rooms/${roomId}/messages/${msg.id}/reactions`, { method: 'POST', token: bob.token, body: { emoji: '🔥' } });
  assert.equal(r1.body.room.messages.find((m) => m.id === msg.id).reactions['🔥'], 1);
  const aliceBoot = await api('/bootstrap', { token: alice.token });
  assert.ok(aliceBoot.body.notifications.some((n) => n.type === 'reaction' && n.roomId === roomId));
  const r2 = await api(`/rooms/${roomId}/messages/${msg.id}/reactions`, { method: 'POST', token: bob.token, body: { emoji: '🔥' } });
  assert.equal(r2.body.room.messages.find((m) => m.id === msg.id).reactions, undefined);
});

test('rooms: permissions for pin, delete, settings and roles', async () => {
  const { body } = await api(`/rooms/${roomId}`, { token: alice.token });
  const aliceMsg = body.room.messages.find((m) => m.text === 'welcome');
  const bobMsg = body.room.messages.find((m) => m.text === 'thanks');
  const bobId = await idOf(alice.token, 'bob_t');

  // A plain member cannot pin, change settings, change roles, or delete other people's messages.
  assert.equal((await api(`/rooms/${roomId}/pin`, { method: 'PUT', token: bob.token, body: { messageId: aliceMsg.id } })).status, 403);
  assert.equal((await api(`/rooms/${roomId}`, { method: 'PATCH', token: bob.token, body: { name: 'hijack' } })).status, 403);
  assert.equal((await api(`/rooms/${roomId}/participants/${bobId}`, { method: 'PATCH', token: bob.token, body: { role: 'admin' } })).status, 403);
  assert.equal((await api(`/rooms/${roomId}/messages/${aliceMsg.id}`, { method: 'DELETE', token: bob.token })).status, 403);

  // The owner can pin, promote, and edit.
  const pinned = await api(`/rooms/${roomId}/pin`, { method: 'PUT', token: alice.token, body: { messageId: aliceMsg.id } });
  assert.equal(pinned.body.room.pinnedId, aliceMsg.id);
  const promoted = await api(`/rooms/${roomId}/participants/${bobId}`, { method: 'PATCH', token: alice.token, body: { role: 'moderator' } });
  assert.equal(promoted.body.room.participants.find((p) => p.userId === bobId).role, 'moderator');
  assert.equal((await api(`/rooms/${roomId}/participants/${bobId}`, { method: 'PATCH', token: alice.token, body: { role: 'owner' } })).status, 400);
  const edited = await api(`/rooms/${roomId}`, { method: 'PATCH', token: alice.token, body: { description: 'updated' } });
  assert.equal(edited.body.room.description, 'updated');

  // A moderator can now delete other people's messages; authors can delete their own.
  const del = await api(`/rooms/${roomId}/messages/${aliceMsg.id}`, { method: 'DELETE', token: bob.token });
  assert.equal(del.status, 200);
  assert.equal(del.body.room.pinnedId, null);
  assert.ok(!del.body.room.messages.some((m) => m.id === aliceMsg.id));
  assert.ok(del.body.room.messages.some((m) => m.id === bobMsg.id));
});

test('rooms: slow mode limits members but not the owner', async () => {
  const room = (await api('/rooms', { method: 'POST', token: alice.token, body: { name: 'slow room', slowMode: true } })).body.room;
  await api(`/rooms/${room.id}/join`, { method: 'POST', token: bob.token });
  const one = await api(`/rooms/${room.id}/messages`, { method: 'POST', token: bob.token, body: { text: 'one' } });
  assert.equal(one.status, 201);
  const two = await api(`/rooms/${room.id}/messages`, { method: 'POST', token: bob.token, body: { text: 'two' } });
  assert.equal(two.status, 429);
  assert.equal((await api(`/rooms/${room.id}/messages`, { method: 'POST', token: alice.token, body: { text: 'a' } })).status, 201);
  assert.equal((await api(`/rooms/${room.id}/messages`, { method: 'POST', token: alice.token, body: { text: 'b' } })).status, 201);
});

test('private rooms: hidden from non-members, join needs the password', async () => {
  assert.equal((await api('/rooms', { method: 'POST', token: alice.token, body: { name: 'secret', privacy: 'private' } })).status, 400);
  const created = await api('/rooms', { method: 'POST', token: alice.token, body: { name: 'secret', privacy: 'private', password: 'open-sesame' } });
  assert.equal(created.status, 201);
  const id = created.body.room.id;
  assert.ok(!JSON.stringify(created.body).includes('open-sesame'));
  const bobBoot = await api('/bootstrap', { token: bob.token });
  assert.ok(!bobBoot.body.rooms.some((r) => r.id === id));
  assert.equal((await api(`/rooms/${id}`, { token: bob.token })).status, 404);
  assert.equal((await api(`/rooms/${id}/join`, { method: 'POST', token: bob.token, body: { password: 'wrong' } })).status, 403);
  assert.equal((await api(`/rooms/${id}/join`, { method: 'POST', token: bob.token, body: { password: 'open-sesame' } })).status, 200);
  assert.equal((await api(`/rooms/${id}`, { token: bob.token })).status, 200);
});

test('rooms: leave, owner rules and delete', async () => {
  const room = (await api('/rooms', { method: 'POST', token: alice.token, body: { name: 'to delete' } })).body.room;
  await api(`/rooms/${room.id}/join`, { method: 'POST', token: bob.token });
  assert.equal((await api(`/rooms/${room.id}/leave`, { method: 'POST', token: alice.token })).status, 400);
  assert.equal((await api(`/rooms/${room.id}/leave`, { method: 'POST', token: bob.token })).status, 200);
  assert.equal((await api(`/rooms/${room.id}`, { method: 'DELETE', token: bob.token })).status, 403);
  assert.equal((await api(`/rooms/${room.id}`, { method: 'DELETE', token: alice.token })).status, 200);
  assert.equal((await api(`/rooms/${room.id}`, { token: alice.token })).status, 404);
});

test('rooms: list supports category and text filters', async () => {
  const tech = await api('/rooms?category=tech', { token: alice.token });
  assert.ok(tech.body.rooms.length >= 1);
  assert.ok(tech.body.rooms.every((r) => r.category === 'tech'));
  const found = await api('/rooms?q=' + encodeURIComponent('غرفة الاختبار'), { token: alice.token });
  assert.equal(found.body.rooms.length, 1);
});

test('friends, follow and block flow', async () => {
  const aliceId = await idOf(bob.token, 'alice_t');
  const bobId = await idOf(alice.token, 'bob_t');
  assert.equal((await api(`/users/${aliceId}/friend-request`, { method: 'POST', token: alice.token })).status, 400); // wrong id space? alice acting on herself via real id
  const req = await api(`/users/${bobId}/friend-request`, { method: 'POST', token: alice.token });
  assert.equal(req.status, 201);
  const bobBoot = await api('/bootstrap', { token: bob.token });
  assert.deepEqual(bobBoot.body.friendRequests, [aliceId]);
  assert.ok(bobBoot.body.notifications.some((n) => n.type === 'friend_request'));
  // Cannot accept a request that does not exist.
  assert.equal((await api(`/users/${bobId}/friend-accept`, { method: 'POST', token: alice.token })).status, 404);
  const accepted = await api(`/users/${aliceId}/friend-accept`, { method: 'POST', token: bob.token });
  assert.deepEqual(accepted.body.friends, [aliceId]);
  assert.deepEqual(accepted.body.friendRequests, []);
  assert.equal((await api(`/users/${aliceId}/friend-request`, { method: 'POST', token: bob.token })).status, 409);

  const followed = await api(`/users/${aliceId}/follow`, { method: 'PUT', token: bob.token });
  assert.deepEqual(followed.body.following, [aliceId]);
  const aliceBoot = await api('/bootstrap', { token: alice.token });
  assert.deepEqual(aliceBoot.body.followers, [bobId]);
  assert.equal((await api(`/users/${aliceId}/follow`, { method: 'DELETE', token: bob.token })).body.following.length, 0);

  const removed = await api(`/users/${aliceId}/friend`, { method: 'DELETE', token: bob.token });
  assert.deepEqual(removed.body.friends, []);
  assert.equal((await api('/users/nobody/friend-request', { method: 'POST', token: bob.token })).status, 404);
});

test('direct messages: open, send, unread, block', async () => {
  const aliceId = await idOf(bob.token, 'alice_t');
  const bobId = await idOf(alice.token, 'bob_t');
  const opened = await api('/conversations', { method: 'POST', token: alice.token, body: { userId: bobId } });
  assert.equal(opened.status, 201);
  const convId = opened.body.conversation.id;
  assert.equal(opened.body.conversation.userId, bobId);
  const again = await api('/conversations', { method: 'POST', token: bob.token, body: { userId: aliceId } });
  assert.equal(again.status, 200);
  assert.equal(again.body.conversation.id, convId);
  assert.equal((await api('/conversations', { method: 'POST', token: alice.token, body: { userId: 'me' } })).status, 400);

  const sent = await api(`/conversations/${convId}/messages`, { method: 'POST', token: alice.token, body: { text: 'hello bob' } });
  assert.equal(sent.status, 201);
  assert.equal(sent.body.conversation.messages[0].from, 'me');
  const bobView = (await api('/bootstrap', { token: bob.token })).body.conversations.find((c) => c.id === convId);
  assert.equal(bobView.unread, 1);
  assert.equal(bobView.messages[0].from, 'them');
  const read = await api(`/conversations/${convId}/read`, { method: 'POST', token: bob.token });
  assert.equal(read.body.conversation.unread, 0);

  // A third user cannot read or write in someone else's conversation.
  const carol = await signUp('+201555100003', 'carol_t');
  assert.equal((await api(`/conversations/${convId}/messages`, { method: 'POST', token: carol.token, body: { text: 'hi' } })).status, 404);

  // Blocking stops new messages in both directions.
  await api(`/users/${aliceId}/block`, { method: 'PUT', token: bob.token });
  assert.equal((await api(`/conversations/${convId}/messages`, { method: 'POST', token: alice.token, body: { text: 'still there?' } })).status, 403);
  assert.equal((await api(`/conversations/${convId}/messages`, { method: 'POST', token: bob.token, body: { text: 'no' } })).status, 403);
  const unblocked = await api(`/users/${aliceId}/block`, { method: 'DELETE', token: bob.token });
  assert.deepEqual(unblocked.body.blocked, []);
});

test('notifications can be marked read', async () => {
  const before = (await api('/bootstrap', { token: bob.token })).body.notifications;
  assert.ok(before.some((n) => !n.read));
  assert.equal((await api(`/notifications/${before[0].id}/read`, { method: 'POST', token: bob.token })).status, 200);
  assert.equal((await api('/notifications/read-all', { method: 'POST', token: bob.token })).status, 200);
  const after = (await api('/bootstrap', { token: bob.token })).body.notifications;
  assert.ok(after.every((n) => n.read));
  // Another user's notification id is not accessible.
  const aliceNotifs = (await api('/bootstrap', { token: alice.token })).body.notifications;
  assert.equal((await api(`/notifications/${aliceNotifs[0].id}/read`, { method: 'POST', token: bob.token })).status, 404);
});

test('reports are stored for rooms and users', async () => {
  assert.equal((await api(`/rooms/${roomId}/report`, { method: 'POST', token: bob.token, body: {} })).status, 400);
  assert.equal((await api(`/rooms/${roomId}/report`, { method: 'POST', token: bob.token, body: { reason: 'spam' } })).status, 201);
  const aliceId = await idOf(bob.token, 'alice_t');
  assert.equal((await api(`/users/${aliceId}/report`, { method: 'POST', token: bob.token, body: { reason: 'spam' } })).status, 201);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 2);
});

test('demo account from the seed can sign in and sees its sample state', async () => {
  const otp = await api('/auth/request-otp', { method: 'POST', body: { phone: '+201000000000' } });
  const v = await api('/auth/verify-otp', { method: 'POST', body: { phone: '+201000000000', code: otp.body.devCode } });
  assert.equal(v.body.needsProfile, false);
  const boot = (await api('/bootstrap', { token: v.body.token })).body;
  assert.deepEqual(boot.myRoomIds.sort(), ['r1', 'r5']);
  assert.deepEqual(boot.friends.sort(), ['u1', 'u4', 'u6']);
  assert.equal(boot.friendRequests.length, 2);
  assert.equal(boot.conversations.length, 3);
});
