const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.join(__dirname, 'expense_tracker.db');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

const DEFAULT_CATEGORIES = [
  { name: 'Food', color: '#f97316', icon: '🍔' },
  { name: 'Transport', color: '#3b82f6', icon: '🚗' },
  { name: 'Housing', color: '#8b5cf6', icon: '🏠' },
  { name: 'Utilities', color: '#06b6d4', icon: '💡' },
  { name: 'Entertainment', color: '#ec4899', icon: '🎬' },
  { name: 'Health', color: '#22c55e', icon: '💊' },
  { name: 'Shopping', color: '#eab308', icon: '🛍️' },
  { name: 'Other', color: '#6b7280', icon: '📦' },
];

function seedDefaultCategories(userId) {
  const insert = db.prepare(
    'INSERT OR IGNORE INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)'
  );
  db.exec('BEGIN');
  try {
    for (const c of DEFAULT_CATEGORIES) insert.run(userId, c.name, c.color, c.icon);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { db, seedDefaultCategories };
