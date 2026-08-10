'use strict';

const Expense = require('./Expense');
const Budget = require('./Budget');
const { currentMonth } = require('../utils/dates');
const { detectAnomalies } = require('../services/ai/anomalyDetection');
const { forecastMonthTotal } = require('../services/ai/budgetForecast');

// Very small in-memory cache: userId -> { ts, data }
const CACHE_TTL_MS = 5 * 60 * 1000;
const cache = new Map();

function cacheGet(userId) {
  const hit = cache.get(userId);
  if (!hit) return null;
  if (Date.now() - hit.ts > CACHE_TTL_MS) {
    cache.delete(userId);
    return null;
  }
  return hit.data;
}

function cacheSet(userId, data) {
  cache.set(userId, { ts: Date.now(), data });
}

function severityFromZ(z) {
  if (z >= 4) return 'CRITICAL';
  if (z >= 3) return 'HIGH';
  if (z >= 2.5) return 'MEDIUM';
  return 'LOW';
}

function groupMonthlyTotals(expenses, monthsBack = 6) {
  const map = new Map();
  for (const e of expenses) {
    const month = String(e.date).slice(0, 7);
    map.set(month, (map.get(month) || 0) + e.amount);
  }

  const now = new Date();
  const months = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push(key);
  }

  return months.map((m) => ({ month: m, total: map.get(m) || 0 }));
}

function detectRecurringCharges(expenses, { minOccurrences = 3, tolerancePct = 0.05 } = {}) {
  // Heuristic: same (description + payment_method) and amount within tolerance repeated across >= minOccurrences
  const groups = new Map();
  for (const e of expenses) {
    const key = `${(e.description || '').trim().toLowerCase()}|${(e.payment_method || '').trim().toLowerCase()}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(e);
  }

  const recurring = [];
  for (const [key, items] of groups.entries()) {
    if (items.length < minOccurrences) continue;
    const base = items[0];
    if (!base.description) continue;

    const withinTol = (a, b) => {
      const max = Math.max(a, b);
      if (max === 0) return true;
      return Math.abs(a - b) / max <= tolerancePct;
    };

    const allSimilar = items.every((x) => withinTol(x.amount, base.amount));
    if (!allSimilar) continue;

    const sorted = [...items].sort((a, b) => (a.date < b.date ? -1 : 1));

    recurring.push({
      key,
      description: base.description,
      paymentMethod: base.payment_method,
      amountAvg: sorted.reduce((s, x) => s + x.amount, 0) / sorted.length,
      occurrences: sorted.length,
      lastDate: sorted[sorted.length - 1].date,
    });
  }

  // highest impact first
  recurring.sort((a, b) => b.amountAvg * b.occurrences - a.amountAvg * a.occurrences);
  return recurring.slice(0, 10);
}

function buildInsights(userId, { month = currentMonth(), anomalyLimit = 200 } = {}) {
  const startDate = `${month}-01`;
  const endDate = `${month}-31`;

  // For anomalies & recurring/trends we need a bit more than just current month.
  const { rows: allRecent } = Expense.list(userId, {
    startDate: null,
    endDate: null,
    limit: anomalyLimit,
    offset: 0,
    sort: 'date',
    dir: 'asc',
  });

  const rawAnomalies = detectAnomalies(allRecent);
  const anomalies = rawAnomalies.map((a) => ({
    type: 'ANOMALY',
    severity: severityFromZ(a.zScore),
    message: `Unusual spend: $${a.expense.amount.toFixed(2)} on ${a.expense.date}`,
    meta: {
      expenseId: a.expense.id,
      amount: a.expense.amount,
      date: a.expense.date,
      zScore: a.zScore,
      threshold: a.threshold,
      mean: a.mean,
      stddev: a.stddev,
    },
  }));

  const trend = groupMonthlyTotals(allRecent, 6);

  const recurringCharges = detectRecurringCharges(allRecent);

  const budgets = Budget.listForMonth(userId, month);
  const budgetAmount = budgets.reduce((sum, b) => sum + (b.amount || 0), 0);

  const { rows: expensesForMonth } = Expense.list(userId, {
    startDate,
    endDate,
    limit: 100000,
    offset: 0,
    sort: 'date',
    dir: 'asc',
  });

  const forecast = forecastMonthTotal(expensesForMonth, month, { budgetAmount: budgetAmount || null });

  return {
    month,
    generatedAt: new Date().toISOString(),
    anomalies,
    trend,
    recurringCharges,
    forecast,
  };
}

function getInsights(userId, opts = {}) {
  if (opts.noCache) return buildInsights(userId, opts);
  const hit = cacheGet(userId);
  if (hit) return hit;
  const data = buildInsights(userId, opts);
  cacheSet(userId, data);
  return data;
}

module.exports = {
  getInsights,
  // exported for tests
  severityFromZ,
  detectRecurringCharges,
  groupMonthlyTotals,
  _cache: cache,
  _CACHE_TTL_MS: CACHE_TTL_MS,
};
