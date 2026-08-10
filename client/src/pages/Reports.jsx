import { useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart from '../components/MonthlyBarChart';

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function Reports() {
  const [month, setMonth] = useState(currentMonth());
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [months, setMonths] = useState(6);

  const [severity, setSeverity] = useState('');
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    api.get('/reports/summary', { params: { month } }).then((res) => setSummary(res.data));
  }, [month]);

  useEffect(() => {
    api.get('/reports/monthly-trend', { params: { months } }).then((res) => setTrend(res.data));
  }, [months]);

  useEffect(() => {
    const params = { month };
    if (severity) params.severity = severity;
    api.get('/reports/insights', { params }).then((res) => setInsights(res.data));
  }, [month, severity]);

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Reports</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 mb-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Spending by category</h2>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
          />
        </div>
        {summary && <CategoryPieChart data={summary.categoryTotals} />}
        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
            <div>
              <div className="text-gray-500">Spent</div>
              <div className="font-semibold">${summary.totalSpent.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">Income</div>
              <div className="font-semibold">${summary.totalIncome.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">Net</div>
              <div className="font-semibold">${summary.netBalance.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">Top category</div>
              <div className="font-semibold">{summary.topCategory ? summary.topCategory.name : '—'}</div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 mb-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-semibold">Spending trend</h2>
          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
          </select>
        </div>
        <MonthlyBarChart data={trend} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Anomaly alerts</h2>
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
          >
            <option value="">All severities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="CRITICAL">Critical</option>
          </select>
        </div>

        {(insights?.anomalies?.length || 0) === 0 ? (
          <div className="text-sm text-gray-400">No anomalies found for selected filter.</div>
        ) : (
          <div className="space-y-2">
            {insights.anomalies.map((a) => (
              <div
                key={a.meta?.expenseId || a.message}
                className="rounded-lg border border-gray-200 dark:border-gray-700 p-3"
              >
                <div className="flex items-center justify-between">
                  <div className="text-sm">{a.message}</div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700">
                    {a.severity}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">z={Number(a.meta?.zScore || 0).toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
