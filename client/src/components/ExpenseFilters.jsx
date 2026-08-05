export default function ExpenseFilters({ categories, filters, onChange }) {
  function update(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div>
        <label className="text-xs text-gray-500">Search</label>
        <input
          type="text"
          className="mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
          placeholder="Description or notes..."
          value={filters.search}
          onChange={(e) => update('search', e.target.value)}
        />
      </div>
      <div>
        <label className="text-xs text-gray-500">Category</label>
        <select
          className="mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
          value={filters.categoryId}
          onChange={(e) => update('categoryId', e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-xs text-gray-500">From</label>
        <input
          type="date"
          className="mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
          value={filters.startDate}
          onChange={(e) => update('startDate', e.target.value)}
        />
      </div>
      <div>
        <label className="text-xs text-gray-500">To</label>
        <input
          type="date"
          className="mt-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
          value={filters.endDate}
          onChange={(e) => update('endDate', e.target.value)}
        />
      </div>
      <button
        onClick={() => onChange({ search: '', categoryId: '', startDate: '', endDate: '' })}
        className="text-sm px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
      >
        Clear
      </button>
    </div>
  );
}
