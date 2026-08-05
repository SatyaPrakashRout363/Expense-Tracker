export default function CategoryBadge({ name, color, icon }) {
  if (!name) return <span className="text-gray-400 text-sm">Uncategorized</span>;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ backgroundColor: `${color}20`, color }}
    >
      <span>{icon}</span> {name}
    </span>
  );
}
