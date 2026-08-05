const express = require('express');
const Expense = require('../models/Expense');
const { todayISO, addInterval } = require('../utils/dates');

const router = express.Router();

// Generate the next occurrence of any due recurring expenses for this user.
// Called on read so the list is always up to date without needing a real cron job.
function materializeDueRecurring(userId) {
  const today = todayISO();
  const due = Expense.dueRecurring(userId, today);
  for (const src of due) {
    Expense.create(userId, {
      categoryId: src.category_id,
      amount: src.amount,
      description: src.description,
      paymentMethod: src.payment_method,
      notes: src.notes,
      date: src.next_occurrence,
      recurringInterval: null,
      recurringSourceId: src.id,
      nextOccurrence: null,
    });
    const next = addInterval(src.next_occurrence, src.recurring_interval);
    Expense.update(src.id, userId, {
      categoryId: src.category_id,
      amount: src.amount,
      description: src.description,
      paymentMethod: src.payment_method,
      notes: src.notes,
      date: src.date,
      recurringInterval: src.recurring_interval,
      nextOccurrence: next,
    });
  }
}

router.get('/', (req, res) => {
  materializeDueRecurring(req.userId);
  const { startDate, endDate, categoryId, search, sort, dir, limit, offset } = req.query;
  const result = Expense.list(req.userId, {
    startDate,
    endDate,
    categoryId,
    search,
    sort,
    dir,
    limit,
    offset,
  });
  res.json(result);
});

router.get('/:id', (req, res) => {
  const expense = Expense.findById(req.params.id, req.userId);
  if (!expense) return res.status(404).json({ error: 'Expense not found' });
  res.json(expense);
});

function validateExpense(body) {
  if (typeof body.amount !== 'number' || body.amount <= 0) {
    return 'Amount must be a positive number';
  }
  if (!body.date) return 'Date is required';
  if (body.recurringInterval && !['weekly', 'monthly', 'yearly'].includes(body.recurringInterval)) {
    return 'Recurring interval must be weekly, monthly, or yearly';
  }
  return null;
}

router.post('/', (req, res) => {
  const error = validateExpense(req.body);
  if (error) return res.status(400).json({ error });

  const data = { ...req.body };
  if (data.recurringInterval) {
    data.nextOccurrence = addInterval(data.date, data.recurringInterval);
  }
  const expense = Expense.create(req.userId, data);
  res.status(201).json(expense);
});

router.put('/:id', (req, res) => {
  const existing = Expense.findById(req.params.id, req.userId);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });

  const error = validateExpense(req.body);
  if (error) return res.status(400).json({ error });

  const data = { ...req.body };
  if (data.recurringInterval) {
    data.nextOccurrence = existing.next_occurrence || addInterval(data.date, data.recurringInterval);
  } else {
    data.nextOccurrence = null;
  }
  const updated = Expense.update(req.params.id, req.userId, data);
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const existing = Expense.findById(req.params.id, req.userId);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });
  Expense.remove(req.params.id, req.userId);
  res.status(204).end();
});

module.exports = router;
