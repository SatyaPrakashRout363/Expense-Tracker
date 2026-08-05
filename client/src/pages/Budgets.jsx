import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';
import BudgetProgressBar from '../components/BudgetProgressBar';

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export default function Budgets() {
  const [month, setMonth] = useState(currentMonth());
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [drafts, setDrafts] = useState({});

  async function load() {
    const [catRes, budgetRes] = await Promise.all([
      api.get('/categories'),
      api.get('/budgets', { params: { month } }),
    ]);
    setCategories(catRes.data);
    setBudgets(budgetRes.data);
  }

  useEffect(() => {
    load();
  }, [month]);

  function budgetFor(categoryId) {
    return budgets.find((b) => b.category_id === categoryId);
  }

  async function saveBudget(categoryId) {
    const amount = parseFloat(drafts[categoryId]);
    if (!amount || amount < 0) {
      toast.error('Enter a valid budget amount');
      return;
    }
    await api.put('/budgets', { categoryId, month, amount });
    toast.success('Budget saved');
    setDrafts((d) => ({ ...d, [categoryId]: '' }));
    load();
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Budgets</h1>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {categories.map((c) => {
          const budget = budgetFor(c.id);
          return (
            <div
              key={c.id}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 font-medium">
                  <span>{c.icon}</span> {c.name}
                </div>
              </div>

              {budget ? (
                <BudgetProgressBar spent={budget.spent} amount={budget.amount} />
              ) : (
                <div className="text-xs text-gray-400 mb-2">No budget set for this month</div>
              )}

              <div className="flex gap-2 mt-3">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={budget ? `Update ($${budget.amount})` : 'Set budget amount'}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm"
                  value={drafts[c.id] || ''}
                  onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                />
                <button
                  onClick={() => saveBudget(c.id)}
                  className="px-3 py-1.5 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
