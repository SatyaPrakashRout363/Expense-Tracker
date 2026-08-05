const { db } = require('../db/init');

const Budget = {
  listForMonth(userId, month) {
    return db
      .prepare(
        `SELECT b.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon
         FROM budgets b JOIN categories c ON c.id = b.category_id
         WHERE b.user_id = ? AND b.month = ? ORDER BY c.name`
      )
      .all(userId, month);
  },
  upsert(userId, categoryId, month, amount) {
    db.prepare(
      `INSERT INTO budgets (user_id, category_id, month, amount) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, category_id, month) DO UPDATE SET amount = excluded.amount`
    ).run(userId, categoryId, month, amount);
    return db
      .prepare('SELECT * FROM budgets WHERE user_id = ? AND category_id = ? AND month = ?')
      .get(userId, categoryId, month);
  },
  remove(id, userId) {
    return db.prepare('DELETE FROM budgets WHERE id = ? AND user_id = ?').run(id, userId);
  },
};

module.exports = Budget;
