export default function FilterBar({ filters, setFilters }) {
  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {/* Mastered filter */}
      <select
        className="input !w-auto"
        value={filters.mastered}
        onChange={e => set('mastered', e.target.value)}
      >
        <option value="">All</option>
        <option value="true">Mastered</option>
        <option value="false">Not Mastered</option>
      </select>

      {/* Sort */}
      <select
        className="input !w-auto"
        value={filters.sort}
        onChange={e => set('sort', e.target.value)}
      >
        <option value="">Custom order</option>
        <option value="name">Name A–Z</option>
        <option value="rarity">Rarity</option>
        <option value="masteredAt">Mastered date</option>
      </select>

      {filters.mastered && (
        <button
          className="btn-ghost text-sm"
          onClick={() => setFilters({ mastered: '', sort: '', search: '' })}
        >
          Clear
        </button>
      )}
    </div>
  );
}