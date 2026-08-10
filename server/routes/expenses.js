const express = require('express');
const Expense = require('../models/Expense');
const User = require('../models/User');
const { todayISO, addInterval } = require('../utils/dates');
const { getRate } = require('../services/fxRateService');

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
      currency: src.currency,
      exchangeRate: src.exchange_rate,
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
      currency: src.currency,
      exchangeRate: src.exchange_rate,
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
  if (body.currency && (typeof body.currency !== 'string' || !/^[A-Za-z]{3}$/.test(body.currency))) {
    return 'Currency must be a 3-letter code';
  }
  if (body.recurringInterval && !['weekly', 'monthly', 'yearly'].includes(body.recurringInterval)) {
    return 'Recurring interval must be weekly, monthly, or yearly';
  }
  return null;
}

async function applyFx(userId, data) {
  const currency = (data.currency || 'USD').toUpperCase();
  const user = User.findById(userId);
  const baseCurrency = (user?.base_currency || 'USD').toUpperCase();

  // store exchangeRate to convert from original currency -> base currency
  const exchangeRate = await getRate(currency, baseCurrency);
  return { ...data, currency, exchangeRate };
}

router.post('/', async (req, res, next) => {
  try {
    const error = validateExpense(req.body);
    if (error) return res.status(400).json({ error });

    let data = { ...req.body };
    data = await applyFx(req.userId, data);

    if (data.recurringInterval) {
      data.nextOccurrence = addInterval(data.date, data.recurringInterval);
    }
    const expense = Expense.create(req.userId, data);
    res.status(201).json(expense);
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const existing = Expense.findById(req.params.id, req.userId);
    if (!existing) return res.status(404).json({ error: 'Expense not found' });

    const error = validateExpense(req.body);
    if (error) return res.status(400).json({ error });

    let data = { ...req.body };
    data = await applyFx(req.userId, data);

    if (data.recurringInterval) {
      data.nextOccurrence = existing.next_occurrence || addInterval(data.date, data.recurringInterval);
    } else {
      data.nextOccurrence = null;
    }
    const updated = Expense.update(req.params.id, req.userId, data);
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', (req, res) => {
  const existing = Expense.findById(req.params.id, req.userId);
  if (!existing) return res.status(404).json({ error: 'Expense not found' });
  Expense.remove(req.params.id, req.userId);
  res.status(204).end();
});

module.exports = router;
