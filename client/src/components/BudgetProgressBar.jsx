export default function BudgetProgressBar({ spent, amount }) {
  const pct = amount > 0 ? Math.min(100, (spent / amount) * 100) : 0;
  const color = pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-green-500';

  return (
    <div>
      <div className="flex justify-between text-xs mb-1 text-gray-500 dark:text-gray-400">
        <span>${spent.toFixed(2)} spent</span>
        <span>${amount.toFixed(2)} budget</span>
      </div>
      <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
      {pct >= 100 && <div className="text-xs text-red-500 mt-1">Over budget</div>}
    </div>
  );
}
