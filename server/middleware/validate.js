'use strict';

// Validation helpers. Each returns an error message, or null when the value is acceptable.

function normalizePhone(phone) {
  return String(phone).replace(/[\s-]/g, '');
}

function validatePhone(phone) {
  if (typeof phone !== 'string') return 'Phone number is required.';
  if (!/^\+?\d{8,15}$/.test(normalizePhone(phone))) return 'Enter a valid phone number (8-15 digits).';
  return null;
}

function validateName(name) {
  if (typeof name !== 'string' || name.trim().length < 2) return 'Name must be at least 2 characters.';
  if (name.trim().length > 60) return 'Name is too long (max 60 characters).';
  return null;
}

function validateUsername(username) {
  if (typeof username !== 'string' || !/^[a-z0-9_]{3,20}$/.test(username)) {
    return 'Username must be 3-20 characters: lowercase letters, digits and underscore.';
  }
  return null;
}

function validateBio(bio) {
  if (typeof bio !== 'string' || bio.length > 200) return 'Bio must be text up to 200 characters.';
  return null;
}

function validateRoomName(name) {
  if (typeof name !== 'string' || name.trim().length < 2) return 'Room name must be at least 2 characters.';
  if (name.trim().length > 60) return 'Room name is too long (max 60 characters).';
  return null;
}

function validateMessageText(text) {
  if (typeof text !== 'string' || text.trim().length === 0) return 'Message text is required.';
  if (text.length > 2000) return 'Message is too long (max 2000 characters).';
  return null;
}

function validateEmoji(emoji) {
  if (typeof emoji !== 'string' || emoji.length === 0 || emoji.length > 16) return 'A single emoji is required.';
  return null;
}

module.exports = {
  normalizePhone, validatePhone, validateName, validateUsername, validateBio,
  validateRoomName, validateMessageText, validateEmoji,
};
