'use strict';

function list(req, res) {
  const categories = req.app.locals.db.prepare('SELECT id, name, emoji FROM categories ORDER BY sort_order').all();
  res.json({ categories });
}

module.exports = { list };
