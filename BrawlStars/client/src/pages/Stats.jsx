import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

const RARITIES = ['Common', 'Rare', 'Super Rare', 'Epic', 'Mythic', 'Legendary'];

export default function Stats() {
  const [brawlers, setBrawlers] = useState([]);

  useEffect(() => { api.get('/brawlers').then(r => setBrawlers(r.data)); }, []);

  const stats = useMemo(() => {
    const total = brawlers.length;
    const mastered = brawlers.filter(b => b.mastered);
    const byRarity = RARITIES.map(r => {
      const all   = brawlers.filter(b => b.rarity === r).length;
      const done  = brawlers.filter(b => b.rarity === r && b.mastered).length;
      return { rarity: r, all, done };
    });
    const first = [...mastered]
      .sort((a, b) => new Date(a.masteredAt || 0) - new Date(b.masteredAt || 0))[0];
    return { total, mastered: mastered.length, byRarity, first };
  }, [brawlers]);

  const pct = stats.total ? Math.round((stats.mastered / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">📊 Stats</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <p className="text-white/60 text-sm">Mastered</p>
          <p className="text-4xl text-brawl-yellow">
            {stats.mastered}
            <span className="text-base text-white/50"> / {stats.total}</span>
          </p>
        </div>
        <div className="card p-4">
          <p className="text-white/60 text-sm">Completion</p>
          <p className="text-4xl text-brawl-blue">{pct}%</p>
        </div>
        <div className="card p-4">
          <p className="text-white/60 text-sm">First mastered</p>
          <p className="text-2xl">{stats.first?.name || '—'}</p>
          {stats.first?.masteredAt && (
            <p className="text-xs text-white/50">
              {new Date(stats.first.masteredAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>

      <div className="card p-4">
        <h2 className="text-xl mb-3">By rarity</h2>
        <div className="space-y-2">
          {stats.byRarity.map(r => {
            const p = r.all ? Math.round((r.done / r.all) * 100) : 0;
            return (
              <div key={r.rarity}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{r.rarity}</span>
                  <span className="text-white/60">{r.done} / {r.all}</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-brawl-yellow" style={{ width: `${p}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}