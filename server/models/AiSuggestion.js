'use strict';

const { db } = require('../db/init');

const AiSuggestion = {
  create({ userId, expenseId, suggestedCategoryId, confidence, reason }) {
    const info = db
      .prepare(
        `INSERT INTO ai_suggestions (user_id, expense_id, suggested_category_id, confidence, reason)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(userId, expenseId || null, suggestedCategoryId || null, confidence || 0, reason || '');

    return db.prepare('SELECT * FROM ai_suggestions WHERE id = ?').get(info.lastInsertRowid);
  },
  listForUser(userId, limit = 50) {
    return db
      .prepare(
        `SELECT s.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon
         FROM ai_suggestions s
         LEFT JOIN categories c ON c.id = s.suggested_category_id
         WHERE s.user_id = ?
         ORDER BY s.created_at DESC, s.id DESC
         LIMIT ?`
      )
      .all(userId, limit);
  },
};

module.exports = AiSuggestion;
