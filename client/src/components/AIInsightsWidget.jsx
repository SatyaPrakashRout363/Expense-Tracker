import { useEffect, useState } from 'react';
import api from '../api/client';

export default function AIInsightsWidget() {
  const [forecast, setForecast] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [forecastRes, anomaliesRes] = await Promise.all([
          api.get('/ai/budget-forecast'),
          api.get('/ai/anomalies?limit=200'),
        ]);
        setForecast(forecastRes.data);
        setAnomalies(anomaliesRes.data.anomalies || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="font-semibold mb-2">AI Insights</h2>
        <div className="text-gray-400 text-sm">Loading AI insights...</div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
      <h2 className="font-semibold mb-2">AI Insights</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Predicted month total</div>
          <div className="text-lg font-bold">${forecast ? forecast.forecastTotal.toFixed(2) : '—'}</div>
          {forecast?.budgetAmount > 0 ? (
            <div className="text-xs text-gray-500 dark:text-gray-400">
              Budget: ${forecast.budgetAmount.toFixed(2)}
              {forecast.predictedOverBudgetDay ? ` • Likely exceed around day ${forecast.predictedOverBudgetDay}` : ''}
            </div>
          ) : (
            <div className="text-xs text-gray-500 dark:text-gray-400">No budgets set for this month</div>
          )}
        </div>

        <div>
          <div className="text-sm text-gray-500 dark:text-gray-400">Recent anomalies</div>
          <div className="text-lg font-bold">{anomalies.length}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {anomalies[0]?.expense
              ? `Latest: ${anomalies[0].expense.description || 'Expense'} ($${anomalies[0].expense.amount.toFixed(2)})`
              : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}
