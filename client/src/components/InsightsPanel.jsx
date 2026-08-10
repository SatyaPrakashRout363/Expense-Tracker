import { useMemo } from 'react';

const severityStyles = {
  LOW: 'border-gray-200 dark:border-gray-700',
  MEDIUM: 'border-yellow-300 dark:border-yellow-700',
  HIGH: 'border-orange-300 dark:border-orange-700',
  CRITICAL: 'border-red-400 dark:border-red-800',
};

const severityBadge = {
  LOW: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-100',
  MEDIUM: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
  HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100',
  CRITICAL: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
};

function money(n) {
  return `$${Number(n || 0).toFixed(2)}`;
}

export default function InsightsPanel({ insights }) {
  const criticalCount = useMemo(
    () => (insights?.anomalies || []).filter((a) => a.severity === 'CRITICAL').length,
    [insights]
  );

  if (!insights) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Smart Spending Insights</h2>
        <div className="text-xs text-gray-500">
          {criticalCount ? `${criticalCount} critical` : '—'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
          <div className="text-xs text-gray-500">Forecast this month</div>
          <div className="text-lg font-semibold mt-1">{money(insights.forecast?.forecastTotal)}</div>
          {typeof insights.forecast?.budgetAmount === 'number' && insights.forecast.budgetAmount > 0 && (
            <div className="text-xs text-gray-500 mt-1">
              Budget: {money(insights.forecast.budgetAmount)}
              {insights.forecast.predictedOverBudgetDay
                ? ` · Over on day ${insights.forecast.predictedOverBudgetDay}`
                : ''}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
          <div className="text-xs text-gray-500">Recurring charges detected</div>
          <div className="text-lg font-semibold mt-1">{insights.recurringCharges?.length || 0}</div>
          <div className="text-xs text-gray-500 mt-1">Top 10 by impact</div>
        </div>

        <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
          <div className="text-xs text-gray-500">Anomalies</div>
          <div className="text-lg font-semibold mt-1">{insights.anomalies?.length || 0}</div>
          <div className="text-xs text-gray-500 mt-1">Z-score based spike detection</div>
        </div>
      </div>

      {(insights.anomalies?.length || 0) > 0 && (
        <div className="mt-4">
          <div className="text-sm font-medium mb-2">Anomaly alerts</div>
          <div className="space-y-2">
            {insights.anomalies.slice(0, 6).map((a) => (
              <div
                key={a.meta?.expenseId || a.message}
                className={`rounded-lg border p-3 ${severityStyles[a.severity] || severityStyles.LOW}`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm">{a.message}</div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${severityBadge[a.severity] || severityBadge.LOW}`}>
                    {a.severity}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  z={Number(a.meta?.zScore || 0).toFixed(2)} · threshold {money(a.meta?.threshold)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(insights.recurringCharges?.length || 0) > 0 && (
        <div className="mt-4">
          <div className="text-sm font-medium mb-2">Recurring charges</div>
          <div className="space-y-2">
            {insights.recurringCharges.slice(0, 5).map((r) => (
              <div key={r.key} className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{r.description}</div>
                  <div className="text-sm">{money(r.amountAvg)}</div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {r.occurrences} occurrences · last {r.lastDate}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
