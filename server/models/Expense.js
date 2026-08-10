const { db } = require('../db/init');

function buildFilters(userId, filters = {}) {
  const clauses = ['e.user_id = ?'];
  const params = [userId];

  if (filters.startDate) {
    clauses.push('e.date >= ?');
    params.push(filters.startDate);
  }
  if (filters.endDate) {
    clauses.push('e.date <= ?');
    params.push(filters.endDate);
  }
  if (filters.categoryId) {
    clauses.push('e.category_id = ?');
    params.push(filters.categoryId);
  }
  if (filters.search) {
    clauses.push('(e.description LIKE ? OR e.notes LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  return { where: clauses.join(' AND '), params };
}

const Expense = {
  list(userId, filters = {}) {
    const { where, params } = buildFilters(userId, filters);
    const sort = filters.sort === 'amount' ? 'amount' : 'date';
    const dir = filters.dir === 'asc' ? 'ASC' : 'DESC';
    const limit = filters.limit ? Number(filters.limit) : 100;
    const offset = filters.offset ? Number(filters.offset) : 0;

    const rows = db
      .prepare(
        `SELECT e.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon
         FROM expenses e LEFT JOIN categories c ON c.id = e.category_id
         WHERE ${where} ORDER BY ${sort} ${dir}, e.id DESC LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    const total = db.prepare(`SELECT COUNT(*) AS count FROM expenses e WHERE ${where}`).get(...params).count;

    return { rows, total };
  },
  findById(id, userId) {
    return db.prepare('SELECT * FROM expenses WHERE id = ? AND user_id = ?').get(id, userId);
  },
  create(userId, data) {
    const stmt = db.prepare(
      `INSERT INTO expenses
        (user_id, category_id, amount, currency, exchange_rate, description, payment_method, notes, date, recurring_interval, recurring_source_id, next_occurrence)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const info = stmt.run(
      userId,
      data.categoryId || null,
      data.amount,
      data.currency || 'USD',
      typeof data.exchangeRate === 'number' ? data.exchangeRate : 1,
      data.description || '',
      data.paymentMethod || 'Cash',
      data.notes || '',
      data.date,
      data.recurringInterval || null,
      data.recurringSourceId || null,
      data.nextOccurrence || null
    );
    return this.findById(info.lastInsertRowid, userId);
  },
  update(id, userId, data) {
    db.prepare(
      `UPDATE expenses SET category_id = ?, amount = ?, currency = ?, exchange_rate = ?, description = ?, payment_method = ?,
        notes = ?, date = ?, recurring_interval = ?, next_occurrence = ?
       WHERE id = ? AND user_id = ?`
    ).run(
      data.categoryId || null,
      data.amount,
      data.currency || 'USD',
      typeof data.exchangeRate === 'number' ? data.exchangeRate : 1,
      data.description || '',
      data.paymentMethod || 'Cash',
      data.notes || '',
      data.date,
      data.recurringInterval || null,
      data.nextOccurrence || null,
      id,
      userId
    );
    return this.findById(id, userId);
  },
  remove(id, userId) {
    return db.prepare('DELETE FROM expenses WHERE id = ? AND user_id = ?').run(id, userId);
  },
  dueRecurring(userId, today) {
    return db
      .prepare(
        `SELECT * FROM expenses
         WHERE user_id = ? AND recurring_interval IS NOT NULL AND next_occurrence IS NOT NULL AND next_occurrence <= ?`
      )
      .all(userId, today);
  },
  categoryTotals(userId, startDate, endDate) {
    return db
      .prepare(
        `SELECT c.id AS category_id, c.name, c.color, c.icon, COALESCE(SUM(e.amount * e.exchange_rate), 0) AS total
         FROM categories c
         LEFT JOIN expenses e ON e.category_id = c.id AND e.date >= ? AND e.date <= ? AND e.user_id = c.user_id
         WHERE c.user_id = ?
         GROUP BY c.id ORDER BY total DESC`
      )
      .all(startDate, endDate, userId);
  },
  monthlyTotals(userId, months) {
    return db
      .prepare(
        `SELECT strftime('%Y-%m', date) AS month, COALESCE(SUM(amount * exchange_rate), 0) AS total
         FROM expenses WHERE user_id = ? AND date >= ?
         GROUP BY month ORDER BY month`
      )
      .all(userId, months);
  },
  totalForRange(userId, startDate, endDate) {
    return db
      .prepare(
        'SELECT COALESCE(SUM(amount * exchange_rate), 0) AS total FROM expenses WHERE user_id = ? AND date >= ? AND date <= ?'
      )
      .get(userId, startDate, endDate).total;
  },
};

module.exports = Expense;
