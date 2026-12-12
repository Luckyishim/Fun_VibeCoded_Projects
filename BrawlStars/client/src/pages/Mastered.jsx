import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const TIER_LABELS = ['—', '1st Tier', '2nd Tier', '3rd Tier'];
const TIER_STYLES = [
  '',
  'border-amber-700/50 bg-amber-800/20 text-amber-200',
  'border-slate-300/40 bg-slate-300/10 text-slate-200',
  'border-yellow-300/40 bg-yellow-300/10 text-yellow-200',
];

const getMasteryDate = (brawler) => {
  const rank = Number(brawler.masteryRank) || 1;
  const milestoneDate = brawler[`mastery${rank}At`];
  if (milestoneDate) return milestoneDate;

  const hasTierDates = [1, 2, 3].some(tier => brawler[`mastery${tier}At`]);
  return hasTierDates ? null : brawler.masteredAt || null;
};

export default function Mastered() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/brawlers', { params: { mastered: 'true' } })
      .then(({ data }) => {
        setList(data.sort((a, b) => {
          const dateA = getMasteryDate(a) || a.createdAt;
          const dateB = getMasteryDate(b) || b.createdAt;
          return new Date(dateA || 0) - new Date(dateB || 0);
        }));
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">🏆 Mastery Timeline</h1>
        <p className="text-white/60 text-sm">
          The order you mastered each brawler ({list.length} total)
        </p>
      </div>

      {loading && <p className="text-white/60">Loading…</p>}

      {!loading && !list.length && (
        <p className="text-white/60">
          You haven't mastered anyone yet. Go to <Link to="/brawlers" className="underline text-brawl-yellow">Brawlers</Link> and mark some!
        </p>
      )}

      <ol className="relative border-l border-white/20 ml-3 space-y-4">
        {list.map((b, i) => {
          const masteryDate = getMasteryDate(b);
          const dateLabel = masteryDate
            ? new Date(masteryDate).toLocaleString()
            : b.createdAt
              ? `Added ${new Date(b.createdAt).toLocaleString()}`
              : 'Date not recorded';

          return (
            <li key={b._id} className="ml-6">
              <span className="absolute -left-3 w-6 h-6 rounded-full bg-brawl-yellow text-black grid place-items-center text-xs font-bold">
                {i + 1}
              </span>
              <div className="card p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-brawl-blue/30 to-brawl-yellow/20 flex-shrink-0 grid place-items-center font-bold text-white/70">
                  {b.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate">{b.name}</p>
                  <p className="text-xs text-white/60">{b.rarity} · {dateLabel}</p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${TIER_STYLES[b.masteryRank] || TIER_STYLES[1]}`}>
                  ★ {TIER_LABELS[b.masteryRank] || TIER_LABELS[1]}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}