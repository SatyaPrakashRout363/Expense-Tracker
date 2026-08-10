'use strict';

// Simple linear regression on cumulative daily spend for a given month.
// Returns forecast for total month spend and days to budget exceed.

function daysInMonth(monthYYYYMM) {
  const [y, m] = monthYYYYMM.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

function dayOfMonth(dateISO) {
  return Number(String(dateISO).slice(8, 10));
}

function linearRegression(points) {
  // points: [{x, y}]
  const n = points.length;
  if (n < 2) return { slope: 0, intercept: points[0]?.y ?? 0 };

  let sumX = 0,
    sumY = 0,
    sumXX = 0,
    sumXY = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXX += p.x * p.x;
    sumXY += p.x * p.y;
  }

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n };

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function forecastMonthTotal(expensesForMonth, month, { budgetAmount = null } = {}) {
  const dim = daysInMonth(month);
  const byDay = new Map();
  for (const e of expensesForMonth) {
    const d = dayOfMonth(e.date);
    byDay.set(d, (byDay.get(d) || 0) + e.amount);
  }

  const days = [...byDay.keys()].sort((a, b) => a - b);
  if (days.length === 0) {
    return {
      month,
      daysInMonth: dim,
      points: [],
      slope: 0,
      intercept: 0,
      forecastTotal: 0,
      budgetAmount,
      predictedOverBudgetDay: null,
    };
  }

  let cumulative = 0;
  const points = [];
  for (const d of days) {
    cumulative += byDay.get(d);
    points.push({ x: d, y: cumulative });
  }

  const { slope, intercept } = linearRegression(points);
  const forecastTotal = Math.max(0, slope * dim + intercept);

  let predictedOverBudgetDay = null;
  if (typeof budgetAmount === 'number' && budgetAmount > 0 && slope > 0) {
    // Find earliest day where predicted cumulative >= budget
    const raw = (budgetAmount - intercept) / slope;
    if (Number.isFinite(raw)) {
      const day = Math.ceil(raw);
      if (day >= 1 && day <= dim) predictedOverBudgetDay = day;
    }
  }

  return {
    month,
    daysInMonth: dim,
    points,
    slope,
    intercept,
    forecastTotal,
    budgetAmount,
    predictedOverBudgetDay,
  };
}

module.exports = { forecastMonthTotal, linearRegression, daysInMonth };
