'use strict';

const express = require('express');
const Expense = require('../models/Expense');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const AiSuggestion = require('../models/AiSuggestion');
const AnomalyAlert = require('../models/AnomalyAlert');
const { categorizeText } = require('../services/ai/categorization');
const { detectAnomalies } = require('../services/ai/anomalyDetection');
const { forecastMonthTotal } = require('../services/ai/budgetForecast');
const { currentMonth } = require('../utils/dates');

const router = express.Router();

// POST /api/ai/categorize
// body: { description, notes?, expenseId? }
router.post('/categorize', (req, res) => {
  const { description, notes, expenseId } = req.body || {};
  if (!description && !notes) {
    return res.status(400).json({ error: 'description or notes is required' });
  }

  const text = `${description || ''} ${notes || ''}`.trim();
  const { categoryName, confidence, matchedKeywords } = categorizeText(text);

  const categories = Category.listForUser(req.userId);
  const matchedCategory = categories.find((c) => c.name.toLowerCase() === categoryName.toLowerCase()) ||
    categories.find((c) => c.name.toLowerCase() === 'other');

  const suggestion = AiSuggestion.create({
    userId: req.userId,
    expenseId: expenseId || null,
    suggestedCategoryId: matchedCategory?.id || null,
    confidence,
    reason: matchedKeywords.length ? `Matched: ${matchedKeywords.join(', ')}` : 'No keyword match; defaulted',
  });

  res.json({
    suggestion,
    category: matchedCategory
      ? { id: matchedCategory.id, name: matchedCategory.name, color: matchedCategory.color, icon: matchedCategory.icon }
      : null,
  });
});

// GET /api/ai/anomalies?months=3&limit=50
router.get('/anomalies', (req, res) => {
  const months = Number(req.query.months) || 3;
  const limit = Number(req.query.limit) || 200;

  // naive range: last N months including current
  const month = currentMonth();
  const startDate = `${month}-01`;
  // include enough rows by limit; keep route simple for now
  const { rows } = Expense.list(req.userId, { startDate: null, endDate: null, limit, offset: 0, sort: 'date', dir: 'asc' });

  const anomalies = detectAnomalies(rows);

  // persist alerts (best-effort; avoid duplicates by unique constraint on expense_id)
  const persisted = [];
  for (const a of anomalies) {
    try {
      const rec = AnomalyAlert.create({
        userId: req.userId,
        expenseId: a.expense.id,
        zScore: a.zScore,
        mean: a.mean,
        stddev: a.stddev,
        threshold: a.threshold,
      });
      persisted.push(rec);
    } catch (e) {
      // ignore duplicates
    }
  }

  res.json({ anomalies, persistedCount: persisted.length });
});

// GET /api/ai/budget-forecast?month=YYYY-MM
router.get('/budget-forecast', (req, res) => {
  const month = req.query.month || currentMonth();
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;

  const { rows } = Expense.list(req.userId, { startDate, endDate, limit: 100000, offset: 0, sort: 'date', dir: 'asc' });

  // total budget for month across all categories
  const budgets = Budget.listForMonth(req.userId, month);
  const budgetAmount = budgets.reduce((sum, b) => sum + (b.amount || 0), 0);

  const forecast = forecastMonthTotal(rows, month, { budgetAmount });
  res.json(forecast);
});

module.exports = router;
