const { db } = require('../db/init');

const User = {
  create(email, passwordHash) {
    const stmt = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)');
    const info = stmt.run(email, passwordHash);
    return { id: info.lastInsertRowid, email };
  },
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },
  findById(id) {
    return db.prepare('SELECT id, email, created_at FROM users WHERE id = ?').get(id);
  },
};

module.exports = User;
