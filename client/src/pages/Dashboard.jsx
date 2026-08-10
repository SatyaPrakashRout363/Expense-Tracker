import { useEffect, useState } from 'react';
import api from '../api/client';
import Layout from '../components/Layout';
import Card from '../components/Card';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart from '../components/MonthlyBarChart';
import ExpenseTable from '../components/ExpenseTable';
import AIInsightsWidget from '../components/AIInsightsWidget';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [summaryRes, trendRes, recentRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/reports/monthly-trend?months=6'),
        api.get('/expenses?limit=5'),
      ]);
      setSummary(summaryRes.data);
      setTrend(trendRes.data);
      setRecent(recentRes.data.rows);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="text-gray-400">Loading dashboard...</div>
      </Layout>
    );
  }

  const netPositive = summary.netBalance >= 0;

  return (
    <Layout>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card title="Spent this month" value={`$${summary.totalSpent.toFixed(2)}`} accent="red" />
        <Card title="Income this month" value={`$${summary.totalIncome.toFixed(2)}`} accent="green" />
        <Card
          title="Net balance"
          value={`${netPositive ? '+' : '-'}$${Math.abs(summary.netBalance).toFixed(2)}`}
          accent={netPositive ? 'green' : 'red'}
        />
        <Card
          title="Top category"
          value={summary.topCategory ? `${summary.topCategory.icon} ${summary.topCategory.name}` : '—'}
          subtitle={summary.topCategory ? `$${summary.topCategory.total.toFixed(2)}` : ''}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 lg:col-span-2">
          <h2 className="font-semibold mb-2">Spending by category</h2>
          <CategoryPieChart data={summary.categoryTotals} />
        </div>
        <AIInsightsWidget />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold mb-2">Last 6 months</h2>
          <MonthlyBarChart data={trend} />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold mb-2">Recent transactions</h2>
          <ExpenseTable expenses={recent} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="font-semibold mb-2">Recent transactions</h2>
        <ExpenseTable expenses={recent} />
      </div>
    </Layout>
  );
}
