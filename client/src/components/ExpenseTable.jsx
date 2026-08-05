import CategoryBadge from './CategoryBadge';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  const editable = Boolean(onEdit || onDelete);

  if (!expenses.length) {
    return <div className="text-sm text-gray-400 py-8 text-center">No expenses found.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
            <th className="py-2 pr-4">Date</th>
            <th className="py-2 pr-4">Description</th>
            <th className="py-2 pr-4">Category</th>
            <th className="py-2 pr-4">Payment</th>
            <th className="py-2 pr-4 text-right">Amount</th>
            {editable && <th className="py-2 pr-4"></th>}
          </tr>
        </thead>
        <tbody>
          {expenses.map((e) => (
            <tr key={e.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
              <td className="py-2 pr-4 whitespace-nowrap">{e.date}</td>
              <td className="py-2 pr-4">
                {e.description || <span className="text-gray-400">—</span>}
                {e.recurring_interval && (
                  <span className="ml-2 text-xs text-indigo-500" title={`Repeats ${e.recurring_interval}`}>
                    🔁
                  </span>
                )}
              </td>
              <td className="py-2 pr-4">
                <CategoryBadge name={e.category_name} color={e.category_color} icon={e.category_icon} />
              </td>
              <td className="py-2 pr-4 text-gray-500">{e.payment_method}</td>
              <td className="py-2 pr-4 text-right font-medium">${e.amount.toFixed(2)}</td>
              {editable && (
                <td className="py-2 pr-4 text-right whitespace-nowrap">
                  {onEdit && (
                    <button onClick={() => onEdit(e)} className="text-indigo-500 hover:underline mr-3">
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button onClick={() => onDelete(e)} className="text-red-500 hover:underline">
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
