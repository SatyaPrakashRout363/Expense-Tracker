'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const Insights = require('../models/Insights');

test('severityFromZ: maps z-score to expected severities', () => {
  assert.equal(Insights.severityFromZ(4.0), 'CRITICAL');
  assert.equal(Insights.severityFromZ(3.2), 'HIGH');
  assert.equal(Insights.severityFromZ(2.5), 'MEDIUM');
  assert.equal(Insights.severityFromZ(1.1), 'LOW');
});

test('detectRecurringCharges: detects repeated transactions by description/payment method and similar amount', () => {
  const expenses = [
    { id: 1, description: 'Netflix', payment_method: 'Credit Card', amount: 15.99, date: '2026-08-01' },
    { id: 2, description: 'Netflix', payment_method: 'Credit Card', amount: 15.99, date: '2026-07-01' },
    { id: 3, description: 'Netflix', payment_method: 'Credit Card', amount: 16.2, date: '2026-06-01' },
    { id: 4, description: 'Groceries', payment_method: 'Cash', amount: 30.0, date: '2026-08-02' },
  ];

  const recurring = Insights.detectRecurringCharges(expenses, { minOccurrences: 3, tolerancePct: 0.05 });
  assert.equal(recurring.length, 1);
  assert.equal(recurring[0].description, 'Netflix');
  assert.equal(recurring[0].occurrences, 3);
  assert.equal(recurring[0].paymentMethod, 'Credit Card');
});

test('groupMonthlyTotals: returns monthsBack items and fills missing months with 0', () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');

  const expenses = [
    { id: 1, amount: 10, date: `${yyyy}-${mm}-01` },
    { id: 2, amount: 5, date: `${yyyy}-${mm}-15` },
  ];

  const trend = Insights.groupMonthlyTotals(expenses, 6);
  assert.equal(trend.length, 6);
  const last = trend[trend.length - 1];
  assert.equal(last.month, `${yyyy}-${mm}`);
  assert.equal(last.total, 15);
});
