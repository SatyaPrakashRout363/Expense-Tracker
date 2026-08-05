const { db } = require('../db/init');

const Category = {
  listForUser(userId) {
    return db.prepare('SELECT * FROM categories WHERE user_id = ? ORDER BY name').all(userId);
  },
  create(userId, { name, color, icon }) {
    const stmt = db.prepare(
      'INSERT INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)'
    );
    const info = stmt.run(userId, name, color || '#6366f1', icon || '📦');
    return this.findById(info.lastInsertRowid, userId);
  },
  findById(id, userId) {
    return db.prepare('SELECT * FROM categories WHERE id = ? AND user_id = ?').get(id, userId);
  },
  update(id, userId, { name, color, icon }) {
    db.prepare(
      'UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ? AND user_id = ?'
    ).run(name, color, icon, id, userId);
    return this.findById(id, userId);
  },
  remove(id, userId) {
    return db.prepare('DELETE FROM categories WHERE id = ? AND user_id = ?').run(id, userId);
  },
};

module.exports = Category;
