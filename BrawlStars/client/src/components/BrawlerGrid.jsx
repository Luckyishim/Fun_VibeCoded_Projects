import BrawlerCard from './BrawlerCard';

export default function BrawlerGrid({ brawlers, onToggle, onDelete, emptyText }) {
  if (!brawlers.length) {
    return (
      <div className="text-center text-white/60 py-16 text-lg">
        {emptyText || 'No brawlers found 😢'}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {brawlers.map(b => (
        <BrawlerCard key={b._id} brawler={b} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </div>
  );
}