const express = require('express');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const { currentMonth } = require('../utils/dates');

const router = express.Router();

router.get('/', (req, res) => {
  const month = req.query.month || currentMonth();
  const budgets = Budget.listForMonth(req.userId, month);
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;
  const totals = Expense.categoryTotals(req.userId, startDate, endDate);
  const totalsByCategory = Object.fromEntries(totals.map((t) => [t.category_id, t.total]));

  const withProgress = budgets.map((b) => ({
    ...b,
    spent: totalsByCategory[b.category_id] || 0,
  }));

  res.json(withProgress);
});

router.put('/', (req, res) => {
  const { categoryId, month, amount } = req.body;
  if (!categoryId || !month || typeof amount !== 'number' || amount < 0) {
    return res.status(400).json({ error: 'categoryId, month, and a non-negative amount are required' });
  }
  const budget = Budget.upsert(req.userId, categoryId, month, amount);
  res.json(budget);
});

router.delete('/:id', (req, res) => {
  Budget.remove(req.params.id, req.userId);
  res.status(204).end();
});

module.exports = router;
