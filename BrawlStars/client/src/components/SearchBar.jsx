export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full md:w-72">
      <input
        className="input pl-9"
        placeholder="Search brawler…"
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50">🔍</span>
    </div>
  );
}