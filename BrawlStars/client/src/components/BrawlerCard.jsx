import { Link } from 'react-router-dom';

const RARITY_COLORS = {
  'Common':      'bg-gray-500',
  'Rare':        'bg-green-500',
  'Super Rare':  'bg-blue-500',
  'Epic':        'bg-purple-500',
  'Mythic':      'bg-red-500',
  'Legendary':   'bg-yellow-500',
};

const RANK_LABEL = ['—', '1st Tier', '2nd Tier', '3rd Tier'];
const RANK_STYLES = [
  '',
  'border-amber-700/50 bg-amber-800/20 text-amber-200',
  'border-slate-300/40 bg-slate-300/10 text-slate-200',
  'border-yellow-300/40 bg-yellow-300/10 text-yellow-200',
];

export default function BrawlerCard({ brawler, onToggle, onDelete, dragHandleProps }) {
  const { _id, name, rarity, mastered, masteryRank, masteredAt } = brawler;

  return (
    <div
      className={`card p-3 flex flex-col relative transition ${
        mastered ? 'ring-2 ring-brawl-gold' : 'opacity-95'
      }`}
    >
      {/* drag handle */}
      {dragHandleProps && (
        <button
          {...dragHandleProps}
          className="absolute top-1 left-1 w-6 h-6 rounded bg-black/40 text-xs cursor-grab active:cursor-grabbing"
          title="Drag to reorder"
        >
          ⋮⋮
        </button>
      )}

      {/* edit link */}
      <Link
        to={`/brawlers/${_id}/edit`}
        className="absolute top-1 right-1 w-6 h-6 rounded bg-black/40 text-xs grid place-items-center hover:bg-black/70"
        title="Edit"
      >
        ✎
      </Link>

      <div className="w-full aspect-square rounded-xl bg-gradient-to-br from-brawl-blue/30 to-brawl-yellow/20 flex items-center justify-center mb-2">
        <span className="text-5xl font-bold text-white/70" aria-hidden="true">
          {name.slice(0, 1).toUpperCase()}
        </span>
      </div>

      {/* name + rarity */}
      <h3 className="text-lg leading-tight truncate" title={name}>{name}</h3>
      <span className={`badge mt-1 w-fit ${RARITY_COLORS[rarity] || 'bg-gray-500'}`}>
        {rarity}
      </span>

      {mastered && masteryRank > 0 && (
        <p className={`mt-2 w-fit rounded-full border px-2 py-1 text-xs font-semibold ${RANK_STYLES[masteryRank] || RANK_STYLES[1]}`}>
          ★ {RANK_LABEL[masteryRank]}
        </p>
      )}
      {mastered && masteredAt && (
        <p className="text-[10px] text-white/60 mt-1">
          {new Date(masteredAt).toLocaleDateString()}
        </p>
      )}

      {/* actions */}
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => onToggle(brawler)}
          className={`flex-1 text-sm ${
            mastered ? 'btn-ghost' : 'btn-primary'
          }`}
        >
          {mastered ? '✓ Mastered' : 'Mark Mastered'}
        </button>
        {onDelete && (
          <button
            onClick={() => onDelete(_id)}
            className="btn-danger text-sm px-2"
            title="Delete"
          >
            🗑
          </button>
        )}
      </div>
    </div>
  );
}