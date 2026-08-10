'use strict';

// Rolling mean/stddev based anomaly detection.
// An anomaly is flagged when amount > mean + (zThreshold * stddev)

function mean(values) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function stddev(values) {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((acc, v) => acc + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function detectAnomalies(expenses, { windowSize = 20, zThreshold = 2.5 } = {}) {
  const sorted = [...expenses].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
  const anomalies = [];

  for (let i = 0; i < sorted.length; i++) {
    const history = sorted.slice(Math.max(0, i - windowSize), i);
    const historyAmounts = history.map((e) => e.amount);
    const m = mean(historyAmounts);
    const s = stddev(historyAmounts);

    // Not enough history to judge.
    if (historyAmounts.length < 5 || s === 0) continue;

    const threshold = m + zThreshold * s;
    if (sorted[i].amount > threshold) {
      anomalies.push({
        expense: sorted[i],
        mean: m,
        stddev: s,
        threshold,
        zScore: (sorted[i].amount - m) / s,
      });
    }
  }

  return anomalies;
}

module.exports = { detectAnomalies, mean, stddev };
