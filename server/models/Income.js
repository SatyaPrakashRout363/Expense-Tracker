const { db } = require('../db/init');

const Income = {
  list(userId, { startDate, endDate } = {}) {
    const clauses = ['user_id = ?'];
    const params = [userId];
    if (startDate) {
      clauses.push('date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      clauses.push('date <= ?');
      params.push(endDate);
    }
    return db
      .prepare(`SELECT * FROM income WHERE ${clauses.join(' AND ')} ORDER BY date DESC, id DESC`)
      .all(...params);
  },
  create(userId, { source, amount, date, notes }) {
    const info = db
      .prepare('INSERT INTO income (user_id, source, amount, date, notes) VALUES (?, ?, ?, ?, ?)')
      .run(userId, source, amount, date, notes || '');
    return db.prepare('SELECT * FROM income WHERE id = ?').get(info.lastInsertRowid);
  },
  update(id, userId, { source, amount, date, notes }) {
    db.prepare(
      'UPDATE income SET source = ?, amount = ?, date = ?, notes = ? WHERE id = ? AND user_id = ?'
    ).run(source, amount, date, notes || '', id, userId);
    return db.prepare('SELECT * FROM income WHERE id = ? AND user_id = ?').get(id, userId);
  },
  remove(id, userId) {
    return db.prepare('DELETE FROM income WHERE id = ? AND user_id = ?').run(id, userId);
  },
  totalForRange(userId, startDate, endDate) {
    return db
      .prepare('SELECT COALESCE(SUM(amount), 0) AS total FROM income WHERE user_id = ? AND date >= ? AND date <= ?')
      .get(userId, startDate, endDate).total;
  },
};

module.exports = Income;
