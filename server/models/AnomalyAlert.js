'use strict';

const { db } = require('../db/init');

const AnomalyAlert = {
  create({ userId, expenseId, zScore, mean, stddev, threshold }) {
    const info = db
      .prepare(
        `INSERT INTO anomaly_alerts (user_id, expense_id, z_score, mean, stddev, threshold)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(userId, expenseId, zScore, mean, stddev, threshold);

    return db.prepare('SELECT * FROM anomaly_alerts WHERE id = ?').get(info.lastInsertRowid);
  },
  listForUser(userId, limit = 50) {
    return db
      .prepare(
        `SELECT a.*, e.amount AS expense_amount, e.description, e.date
         FROM anomaly_alerts a
         JOIN expenses e ON e.id = a.expense_id
         WHERE a.user_id = ?
         ORDER BY a.created_at DESC, a.id DESC
         LIMIT ?`
      )
      .all(userId, limit);
  },
};

module.exports = AnomalyAlert;
