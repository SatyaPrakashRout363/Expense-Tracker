import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import Layout from '../components/Layout';
import Modal from '../components/Modal';

const emptyForm = { source: '', amount: '', date: new Date().toISOString().slice(0, 10), notes: '' };

export default function Income() {
  const [income, setIncome] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  async function load() {
    const { data } = await api.get('/income');
    setIncome(data);
  }

  useEffect(() => {
    load();
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(entry) {
    setEditing(entry);
    setForm({ source: entry.source, amount: entry.amount, date: entry.date, notes: entry.notes || '' });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.source || !amount || amount <= 0 || !form.date) {
      toast.error('Source, a positive amount, and date are required');
      return;
    }
    const payload = { ...form, amount };
    try {
      if (editing) {
        await api.put(`/income/${editing.id}`, payload);
        toast.success('Income updated');
      } else {
        await api.post('/income', payload);
        toast.success('Income added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    }
  }

  async function handleDelete(entry) {
    if (!window.confirm(`Delete income "${entry.source}"?`)) return;
    await api.delete(`/income/${entry.id}`);
    toast.success('Income deleted');
    load();
  }

  const total = income.reduce((sum, i) => sum + i.amount, 0);

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Income</h1>
        <button onClick={openAdd} className="text-sm px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700">
          + Add Income
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
        {income.length === 0 ? (
          <div className="text-sm text-gray-400 py-8 text-center">No income recorded yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Source</th>
                <th className="py-2 pr-4">Notes</th>
                <th className="py-2 pr-4 text-right">Amount</th>
                <th className="py-2 pr-4"></th>
              </tr>
            </thead>
            <tbody>
              {income.map((i) => (
                <tr key={i.id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="py-2 pr-4 whitespace-nowrap">{i.date}</td>
                  <td className="py-2 pr-4">{i.source}</td>
                  <td className="py-2 pr-4 text-gray-500">{i.notes}</td>
                  <td className="py-2 pr-4 text-right font-medium text-green-600 dark:text-green-400">
                    +${i.amount.toFixed(2)}
                  </td>
                  <td className="py-2 pr-4 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(i)} className="text-indigo-500 hover:underline mr-3">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(i)} className="text-red-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {income.length > 0 && <div className="text-xs text-gray-400 mt-3">Total: ${total.toFixed(2)}</div>}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Income' : 'Add Income'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs text-gray-500">Source</label>
              <input
                type="text"
                required
                className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                value={form.source}
                onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                placeholder="e.g. Salary, Freelance"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                />
              </div>
              <div>
                <label className="text-xs text-gray-500">Date</label>
                <input
                  type="date"
                  required
                  className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500">Notes</label>
              <textarea
                className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900"
                rows={2}
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700">
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
