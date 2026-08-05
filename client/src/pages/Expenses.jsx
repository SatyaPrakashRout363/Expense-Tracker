import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';
import ExpenseFilters from '../components/ExpenseFilters';
import ExpenseTable from '../components/ExpenseTable';
import ExpenseForm from '../components/ExpenseForm';
import Modal from '../components/Modal';

const emptyFilters = { search: '', categoryId: '', startDate: '', endDate: '' };

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadExpenses = useCallback(async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const { data } = await api.get('/expenses', { params });
    setExpenses(data.rows);
    setTotal(data.total);
    setLoading(false);
  }, [filters]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  function openAdd() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(expense) {
    setEditing(expense);
    setModalOpen(true);
  }

  async function handleSubmit(data) {
    try {
      if (editing) {
        await api.put(`/expenses/${editing.id}`, data);
        toast.success('Expense updated');
      } else {
        await api.post('/expenses', data);
        toast.success('Expense added');
      }
      setModalOpen(false);
      loadExpenses();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    }
  }

  async function handleDelete(expense) {
    if (!window.confirm(`Delete "${expense.description || 'this expense'}"?`)) return;
    await api.delete(`/expenses/${expense.id}`);
    toast.success('Expense deleted');
    loadExpenses();
  }

  function exportCsv() {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    const query = new URLSearchParams(params).toString();
    const token = localStorage.getItem('token');
    fetch(`/api/reports/export/csv?${query}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Expenses</h1>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="text-sm px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            Export CSV
          </button>
          <button onClick={openAdd} className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
            + Add Expense
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 mb-4">
        <ExpenseFilters categories={categories} filters={filters} onChange={setFilters} />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        {loading ? (
          <div className="text-gray-400">Loading...</div>
        ) : (
          <>
            <ExpenseTable expenses={expenses} onEdit={openEdit} onDelete={handleDelete} />
            <div className="text-xs text-gray-400 mt-3">{total} total expense(s)</div>
          </>
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Expense' : 'Add Expense'} onClose={() => setModalOpen(false)}>
          <ExpenseForm
            categories={categories}
            initial={editing}
            onSubmit={handleSubmit}
            onCancel={() => setModalOpen(false)}
          />
        </Modal>
      )}
    </Layout>
  );
}
