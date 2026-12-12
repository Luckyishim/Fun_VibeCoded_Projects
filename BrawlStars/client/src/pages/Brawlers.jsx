import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import BrawlerGrid from '../components/BrawlerGrid';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';

export default function Brawlers() {
  const [brawlers, setBrawlers] = useState([]);
  const [loading, setLoading]   = useState(true);   // ← initial true, no setState needed in effect
  const [filters, setFilters]   = useState({ mastered: '', sort: '', search: '' });

  useEffect(() => {
    let cancelled = false;

    const fetchBrawlers = async () => {
      try {
        const { data } = await api.get('/brawlers');
        if (cancelled) return;
        setBrawlers(data);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchBrawlers();
    return () => { cancelled = true; };
  }, []);

  const toggleMastered = async (b) => {
    setBrawlers(prev =>
      prev.map(x => x._id === b._id ? { ...x, mastered: !x.mastered } : x)
    );
    const { data } = await api.put(`/brawlers/${b._id}`, { mastered: !b.mastered });
    setBrawlers(prev => prev.map(x => x._id === b._id ? data : x));
  };

  const remove = async (id) => {
    if (!confirm('Delete this brawler?')) return;
    await api.delete(`/brawlers/${id}`);
    setBrawlers(prev => prev.filter(x => x._id !== id));
  };

  const visible = useMemo(() => {
    let list = [...brawlers];

    if (filters.mastered === 'true')  list = list.filter(b => b.mastered);
    if (filters.mastered === 'false') list = list.filter(b => !b.mastered);
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      list = list.filter(b => b.name.toLowerCase().includes(q));
    }

    if (filters.sort === 'name')       list.sort((a, b) => a.name.localeCompare(b.name));
    if (filters.sort === 'rarity')     list.sort((a, b) => a.rarity.localeCompare(b.rarity));
    if (filters.sort === 'masteredAt') list.sort((a, b) => {
      const A = a.masteredAt ? new Date(a.masteredAt) : 0;
      const B = b.masteredAt ? new Date(b.masteredAt) : 0;
      return A - B;
    });

    return list;
  }, [brawlers, filters]);

  const total    = brawlers.length;
  const mastered = brawlers.filter(b => b.mastered).length;
  const progress = total ? Math.round((mastered / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">All Brawlers</h1>
          <p className="text-white/60 text-sm">
            {mastered} / {total} mastered · {progress}%
          </p>
        </div>
        <Link to="/brawlers/new" className="btn-primary">+ Add Brawler</Link>
      </div>

      <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-brawl-yellow to-brawl-gold"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <SearchBar value={filters.search}
                   onChange={v => setFilters(f => ({ ...f, search: v }))} />
        <FilterBar filters={filters} setFilters={setFilters} />
      </div>

      {loading ? (
        <p className="text-white/60">Loading…</p>
      ) : (
        <BrawlerGrid
          brawlers={visible}
          onToggle={toggleMastered}
          onDelete={remove}
        />
      )}
    </div>
  );
}