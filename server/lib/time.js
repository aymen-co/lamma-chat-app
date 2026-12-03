'use strict';

// Short Arabic time labels shown next to messages and notifications:
// "الآن", "8:02 م", "أمس", or "d/m" for older items.

function parts(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
  const out = {};
  for (const p of fmt.formatToParts(date)) out[p.type] = p.value;
  return out;
}

function dayNumber(p) {
  return Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day)) / 86400000;
}

function timeLabel(isoString, { now = new Date(), timeZone = 'Africa/Cairo' } = {}) {
  const then = new Date(isoString);
  if (Number.isNaN(then.getTime())) return '';
  const diffMs = now.getTime() - then.getTime();
  if (diffMs < 60 * 1000) return 'الآن';
  const a = parts(then, timeZone);
  const b = parts(now, timeZone);
  const dayDiff = dayNumber(b) - dayNumber(a);
  if (dayDiff === 0) {
    return `${a.hour}:${a.minute} ${a.dayPeriod === 'AM' ? 'ص' : 'م'}`;
  }
  if (dayDiff === 1) return 'أمس';
  return `${a.day}/${a.month}`;
}

module.exports = { timeLabel };
