import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';
import Card from '../components/Card';
import CategoryPieChart from '../components/CategoryPieChart';
import MonthlyBarChart from '../components/MonthlyBarChart';
import ExpenseTable from '../components/ExpenseTable';
import InsightsPanel from '../components/InsightsPanel';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recent, setRecent] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [summaryRes, trendRes, recentRes, insightsRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/reports/monthly-trend?months=6'),
        api.get('/expenses?limit=5'),
        api.get('/reports/insights'),
      ]);
      setSummary(summaryRes.data);
      setTrend(trendRes.data);
      setRecent(recentRes.data.rows);
      setInsights(insightsRes.data);
      setLoading(false);

      const critical = (insightsRes.data?.anomalies || []).filter((a) => a.severity === 'CRITICAL');
      if (critical.length) {
        toast.error(`CRITICAL spending alert: ${critical[0].message}`);
      }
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

      <div className="mb-6">
        <InsightsPanel insights={insights} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold mb-2">Spending by category</h2>
          <CategoryPieChart data={summary.categoryTotals} />
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold mb-2">Last 6 months</h2>
          <MonthlyBarChart data={trend} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        <h2 className="font-semibold mb-2">Recent transactions</h2>
        <ExpenseTable expenses={recent} />
      </div>
    </Layout>
  );
}
