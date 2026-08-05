import { useEffect, useState } from 'react';

const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Other'];
const RECURRING_OPTIONS = [
  { value: '', label: 'One-time' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

const emptyForm = {
  amount: '',
  categoryId: '',
  description: '',
  paymentMethod: 'Cash',
  notes: '',
  date: new Date().toISOString().slice(0, 10),
  recurringInterval: '',
};

export default function ExpenseForm({ categories, initial, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initial) {
      setForm({
        amount: initial.amount,
        categoryId: initial.category_id || '',
        description: initial.description || '',
        paymentMethod: initial.payment_method || 'Cash',
        notes: initial.notes || '',
        date: initial.date,
        recurringInterval: initial.recurring_interval || '',
      });
    } else {
      setForm(emptyForm);
    }
  }, [initial]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      setError('Amount must be a positive number');
      return;
    }
    if (!form.date) {
      setError('Date is required');
      return;
    }
    setError('');
    onSubmit({
      amount,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      description: form.description,
      paymentMethod: form.paymentMethod,
      notes: form.notes,
      date: form.date,
      recurringInterval: form.recurringInterval || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {error && <div className="text-sm text-red-500">{error}</div>}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500">Amount</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
            value={form.amount}
            onChange={(e) => update('amount', e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-xs text-gray-500">Date</label>
          <input
            type="date"
            className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
            value={form.date}
            onChange={(e) => update('date', e.target.value)}
            required
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500">Description</label>
        <input
          type="text"
          className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="e.g. Groceries at Whole Foods"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500">Category</label>
          <select
            className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
            value={form.categoryId}
            onChange={(e) => update('categoryId', e.target.value)}
          >
            <option value="">Uncategorized</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500">Payment Method</label>
          <select
            className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
            value={form.paymentMethod}
            onChange={(e) => update('paymentMethod', e.target.value)}
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-500">Recurring</label>
        <select
          className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
          value={form.recurringInterval}
          onChange={(e) => update('recurringInterval', e.target.value)}
        >
          {RECURRING_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs text-gray-500">Notes</label>
        <textarea
          className="w-full mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
          rows={2}
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
        )}
        <button type="submit" className="px-4 py-2 rounded-lg text-sm bg-indigo-600 text-white hover:bg-indigo-700">
          {initial ? 'Save Changes' : 'Add Expense'}
        </button>
      </div>
    </form>
  );
}
