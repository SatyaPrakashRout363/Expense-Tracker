'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { forecastMonthTotal } = require('../services/ai/budgetForecast');

test('forecastMonthTotal: forecasts higher than current cumulative when slope positive', () => {
  // day 1: 10, day 2: 20, day 3: 30 => cumulative 60 by day 3
  const expenses = [
    { id: 1, date: '2026-08-01', amount: 10 },
    { id: 2, date: '2026-08-02', amount: 20 },
    { id: 3, date: '2026-08-03', amount: 30 },
  ];

  const res = forecastMonthTotal(expenses, '2026-08', { budgetAmount: 200 });
  assert.equal(res.month, '2026-08');
  assert.ok(res.forecastTotal >= 60);
  assert.ok(res.daysInMonth >= 28);
});

test('forecastMonthTotal: predictedOverBudgetDay is null when no budget provided', () => {
  const expenses = [{ id: 1, date: '2026-08-01', amount: 50 }];
  const res = forecastMonthTotal(expenses, '2026-08');
  assert.equal(res.predictedOverBudgetDay, null);
});
