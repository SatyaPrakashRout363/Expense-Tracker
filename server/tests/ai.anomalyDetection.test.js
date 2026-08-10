'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { detectAnomalies } = require('../services/ai/anomalyDetection');

test('detectAnomalies: flags a large spike compared to rolling history', () => {
  const expenses = [];
  // build some variance in history so stddev is non-zero
  for (let i = 1; i <= 30; i++) {
    const amount = i % 2 === 0 ? 10 : 12;
    expenses.push({ id: i, date: `2026-08-${String(i).padStart(2, '0')}`, amount });
  }
  expenses.push({ id: 31, date: '2026-08-31', amount: 200 });

  const anomalies = detectAnomalies(expenses, { windowSize: 20, zThreshold: 2.5 });
  assert.ok(anomalies.length >= 1);
  assert.equal(anomalies[0].expense.amount, 200);
});
