'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const auth = require('../controllers/authController');
const me = require('../controllers/meController');
const categories = require('../controllers/categoryController');
const rooms = require('../controllers/roomController');
const users = require('../controllers/userController');
const conversations = require('../controllers/conversationController');
const notifications = require('../controllers/notificationController');

const router = express.Router();

// Public
router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.get('/categories', categories.list);
router.post('/auth/request-otp', auth.requestOtp);
router.post('/auth/verify-otp', auth.verifyOtp);

// Everything below needs a valid session token.
router.use(requireAuth);

router.get('/bootstrap', me.bootstrap);
router.get('/me', me.getMe);
router.put('/me', me.updateMe);

router.get('/rooms', rooms.list);
router.post('/rooms', rooms.create);
router.get('/rooms/:id', rooms.get);
router.patch('/rooms/:id', rooms.update);
router.delete('/rooms/:id', rooms.remove);
router.post('/rooms/:id/join', rooms.join);
router.post('/rooms/:id/leave', rooms.leave);
router.post('/rooms/:id/messages', rooms.postMessage);
router.delete('/rooms/:id/messages/:messageId', rooms.deleteMessage);
router.post('/rooms/:id/messages/:messageId/reactions', rooms.react);
router.put('/rooms/:id/pin', rooms.pin);
router.patch('/rooms/:id/participants/:userId', rooms.changeRole);
router.delete('/rooms/:id/participants/:userId', rooms.removeParticipant);
router.post('/rooms/:id/report', rooms.report);

router.post('/users/:id/friend-request', users.sendFriendRequest);
router.post('/users/:id/friend-accept', users.acceptFriend);
router.post('/users/:id/friend-reject', users.rejectFriend);
router.delete('/users/:id/friend', users.removeFriend);
router.put('/users/:id/follow', users.follow);
router.delete('/users/:id/follow', users.unfollow);
router.put('/users/:id/block', users.block);
router.delete('/users/:id/block', users.unblock);
router.post('/users/:id/report', users.report);

router.post('/conversations', conversations.open);
router.post('/conversations/:id/messages', conversations.send);
router.post('/conversations/:id/read', conversations.read);

router.post('/notifications/read-all', notifications.readAll);
router.post('/notifications/:id/read', notifications.readOne);

module.exports = router;
