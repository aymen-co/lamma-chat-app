'use strict';

const crypto = require('crypto');
const { badRequest } = require('./http');

// "m12" -> 12. Throws a 400 for anything that is not prefix + positive integer.
function parseRef(prefix, value) {
  const m = new RegExp(`^${prefix}(\\d{1,12})$`).exec(String(value || ''));
  if (!m) throw badRequest('Invalid id.');
  return Number(m[1]);
}

function newId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

module.exports = { parseRef, newId };
