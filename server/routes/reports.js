const express = require('express');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const { currentMonth, monthsAgoISO, todayISO } = require('../utils/dates');

const router = express.Router();

router.get('/summary', (req, res) => {
  const month = req.query.month || currentMonth();
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;

  const totalSpent = Expense.totalForRange(req.userId, startDate, endDate);
  const totalIncome = Income.totalForRange(req.userId, startDate, endDate);
  const categoryTotals = Expense.categoryTotals(req.userId, startDate, endDate);
  const topCategory = categoryTotals.filter((c) => c.total > 0)[0] || null;

  res.json({
    month,
    totalSpent,
    totalIncome,
    netBalance: totalIncome - totalSpent,
    topCategory,
    categoryTotals,
  });
});

router.get('/monthly-trend', (req, res) => {
  const months = Number(req.query.months) || 6;
  const since = monthsAgoISO(months - 1).slice(0, 7) + '-01';
  const totals = Expense.monthlyTotals(req.userId, since);
  res.json(totals);
});

router.get('/export/csv', (req, res) => {
  const { startDate, endDate, categoryId } = req.query;
  const { rows } = Expense.list(req.userId, {
    startDate,
    endDate,
    categoryId,
    limit: 100000,
    offset: 0,
  });

  const header = ['Date', 'Category', 'Description', 'Amount', 'Payment Method', 'Notes'];
  const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [header.join(',')];
  for (const r of rows) {
    lines.push(
      [r.date, r.category_name || '', r.description, r.amount, r.payment_method, r.notes]
        .map(escapeCsv)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="expenses-${todayISO()}.csv"`);
  res.send(lines.join('\n'));
});

module.exports = router;
