const { db } = require('../db/init');

const User = {
  create(email, passwordHash, baseCurrency = 'USD') {
    const stmt = db.prepare('INSERT INTO users (email, password_hash, base_currency) VALUES (?, ?, ?)');
    const info = stmt.run(email, passwordHash, baseCurrency);
    return { id: info.lastInsertRowid, email, base_currency: baseCurrency };
  },
  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },
  findById(id) {
    return db.prepare('SELECT id, email, base_currency, created_at FROM users WHERE id = ?').get(id);
  },
  updateBaseCurrency(id, baseCurrency) {
    db.prepare('UPDATE users SET base_currency = ? WHERE id = ?').run(baseCurrency, id);
    return this.findById(id);
  },
};

module.exports = User;
