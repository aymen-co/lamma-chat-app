'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { timeLabel } = require('../lib/time');

const opts = (now) => ({ now: new Date(now), timeZone: 'Africa/Cairo' });

test('timeLabel: just now, same day, yesterday, older', () => {
  const now = '2026-12-03T18:00:00Z'; // 20:00 in Cairo (UTC+2)
  assert.equal(timeLabel('2026-12-03T17:59:40Z', opts(now)), 'الآن');
  assert.equal(timeLabel('2026-12-03T17:02:00Z', opts(now)), '7:02 م');
  assert.equal(timeLabel('2026-12-03T06:10:00Z', opts(now)), '8:10 ص');
  assert.equal(timeLabel('2026-12-02T12:00:00Z', opts(now)), 'أمس');
  assert.equal(timeLabel('2026-11-20T12:00:00Z', opts(now)), '20/11');
  assert.equal(timeLabel('not a date', opts(now)), '');
});
