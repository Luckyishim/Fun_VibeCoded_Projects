import { useEffect, useState } from 'react';
import api from '../api/axios';

const MILESTONES = [
  { field: 'unlockedAt', label: 'Unlocked' },
  { field: 'mastery1At', label: '1st Tier' },
  { field: 'mastery2At', label: '2nd Tier' },
  { field: 'mastery3At', label: '3rd Tier' },
];

const STATUS_OPTIONS = [
  'Not Unlocked',
  'Unlocked',
  '1st Tier',
  '2nd Tier',
  '3rd Tier',
];

const STATUS_STYLES = [
  'border-slate-400/20 bg-slate-400/10 text-slate-300',
  'border-sky-400/30 bg-sky-400/10 text-sky-200',
  'border-amber-700/50 bg-amber-800/20 text-amber-200',
  'border-slate-300/40 bg-slate-300/10 text-slate-200',
  'border-amber-300/40 bg-amber-300/10 text-amber-200',
];

const toLocalDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

const toISOStringOrNull = (value) => value ? new Date(value).toISOString() : null;

const getStage = (brawler) => {
  const rank = Number(brawler.masteryRank) || 0;
  if (rank > 0) return rank + 1;
  if (brawler.mastered) return 2;
  return brawler.unlocked ? 1 : 0;
};

const getStatus = (brawler) => STATUS_OPTIONS[getStage(brawler)];

const getElapsedDays = (unlockedAt, milestoneAt) => {
  if (!unlockedAt || !milestoneAt) return 'Not recorded';
  const days = (new Date(milestoneAt) - new Date(unlockedAt)) / 86400000;
  return days < 0 ? 'Check date order' : `${days.toFixed(2)} days`;
};

export default function Admin() {
  const [brawlers, setBrawlers] = useState([]);
  const [bulk, setBulk] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/brawlers');
      setBrawlers(data);
      setError('');
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not load brawlers.');
    }
  };

  useEffect(() => {
    let active = true;
    api.get('/brawlers')
      .then(({ data }) => {
        if (active) setBrawlers(data);
      })
      .catch(err => {
        if (active) setError(err?.response?.data?.error || 'Could not load brawlers.');
      });

    return () => { active = false; };
  }, []);

  const editProgress = (brawler) => {
    if (editingId === brawler._id) {
      setEditingId('');
      setProgress(null);
      return;
    }

    setEditingId(brawler._id);
    setProgress({
      stage: getStage(brawler),
      unlockedAt: toLocalDateTime(brawler.unlockedAt),
      mastery1At: toLocalDateTime(brawler.mastery1At),
      mastery2At: toLocalDateTime(brawler.mastery2At),
      mastery3At: toLocalDateTime(brawler.mastery3At),
    });
    setError('');
    setMsg('');
  };

  const saveProgress = async (brawler) => {
    const enteredDates = MILESTONES
      .map(({ field }) => progress[field])
      .filter(Boolean)
      .map(value => new Date(value));

    for (let i = 1; i < enteredDates.length; i++) {
      if (enteredDates[i] < enteredDates[i - 1]) {
        setError('Milestone date and time must follow the mastery order.');
        return;
      }
    }

    const rank = Math.max(0, Number(progress.stage) - 1);
    const dates = Object.fromEntries(
      MILESTONES.map(({ field }) => [field, toISOStringOrNull(progress[field])])
    );
    const payload = {
      ...dates,
      unlocked: Number(progress.stage) > 0,
      masteryRank: rank,
      mastered: rank > 0,
      masteredAt: rank > 0 ? dates[`mastery${rank}At`] : null,
    };

    setSaving(true);
    setError('');
    setMsg('');
    try {
      const { data } = await api.put(`/brawlers/${brawler._id}`, payload);
      setBrawlers(current => current.map(item => item._id === brawler._id ? data : item));
      setProgress({
        stage: getStage(data),
        unlockedAt: toLocalDateTime(data.unlockedAt),
        mastery1At: toLocalDateTime(data.mastery1At),
        mastery2At: toLocalDateTime(data.mastery2At),
        mastery3At: toLocalDateTime(data.mastery3At),
      });
      setMsg(`${brawler.name} mastery progress saved.`);
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not save mastery progress.');
    } finally {
      setSaving(false);
    }
  };

  const importBulk = async () => {
    const names = bulk.split('\n').map(s => s.trim()).filter(Boolean);
    let imported = 0;
    for (const name of names) {
      try {
        await api.post('/brawlers', { name });
        imported++;
      } catch {
        // Continue importing the remaining names.
      }
    }
    setBulk('');
    setMsg(`Imported ${imported} of ${names.length} names.`);
    load();
  };

  const move = async (idx, dir) => {
    const next = [...brawlers];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    [next[idx], next[j]] = [next[j], next[idx]];
    setBrawlers(next);
    try {
      await api.post('/brawlers/reorder', { orderedIds: next.map(b => b._id) });
      setError('');
    } catch (err) {
      setBrawlers(brawlers);
      setError(err?.response?.data?.error || 'Could not save the new order.');
    }
  };

  const filteredBrawlers = brawlers
    .map((brawler, index) => ({ brawler, index }))
    .filter(({ brawler }) => {
      const matchesSearch = brawler.name.toLowerCase().includes(search.trim().toLowerCase());
      const matchesStatus = statusFilter === 'all' || getStage(brawler) === Number(statusFilter);
      return matchesSearch && matchesStatus;
    });
  const hasFilters = Boolean(search.trim()) || statusFilter !== 'all';

  return (
    <div className="space-y-6">
      <h1 className="text-3xl">🛠 Admin</h1>

      <div className="card p-4 space-y-2">
        <h2 className="text-xl">Bulk import (one name per line)</h2>
        <textarea
          className="input" rows={6}
          value={bulk} onChange={e => setBulk(e.target.value)}
          placeholder={'Spike\nCrow\nLeon\n…'}
        />
        <button className="btn-primary" onClick={importBulk}>Import</button>
      </div>

      <div className="card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl">Mastery management</h2>
            <p className="text-sm text-white/50">
              Showing {filteredBrawlers.length} of {brawlers.length} brawlers
            </p>
          </div>
          <span className="text-xs text-white/50">
            Mastered page remains the completion timeline
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,0.6fr)]">
          <input
            className="input"
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search brawlers…"
            aria-label="Search brawlers"
          />
          <select
            className="input"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            aria-label="Filter by mastery status"
          >
            <option value="all">All mastery statuses</option>
            {STATUS_OPTIONS.map((status, stage) => (
              <option key={status} value={stage}>{status}</option>
            ))}
          </select>
        </div>

        {error && <p role="alert" className="text-red-400 text-sm mb-3">{error}</p>}
        {msg && <p role="status" className="text-emerald-300 text-sm">{msg}</p>}
        <ul className="divide-y divide-white/10">
          {filteredBrawlers.map(({ brawler: b, index }) => {
            const stage = getStage(b);
            return (
              <li key={b._id} className="py-4">
                <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:flex-row sm:items-center">
                  <span className="w-8 text-sm text-white/40">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{b.name}</span>
                  <span className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[stage]}`}>
                    {getStatus(b)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button className="btn-ghost text-xs" onClick={() => editProgress(b)}>
                      {editingId === b._id ? 'Close' : 'Edit mastery'}
                    </button>
                    <button
                      className="btn-ghost text-xs"
                      onClick={() => move(index, -1)}
                      disabled={hasFilters || index === 0}
                      title={hasFilters ? 'Clear filters to reorder' : 'Move up'}
                    >
                      ↑
                    </button>
                    <button
                      className="btn-ghost text-xs"
                      onClick={() => move(index, 1)}
                      disabled={hasFilters || index === brawlers.length - 1}
                      title={hasFilters ? 'Clear filters to reorder' : 'Move down'}
                    >
                      ↓
                    </button>
                  </div>
                </div>

                {editingId === b._id && progress && (
                  <div className="mt-3 space-y-4 rounded-xl border border-white/10 bg-black/20 p-4 sm:ml-11">
                  <label className="block max-w-sm">
                    <span className="text-sm text-white/70">Current status</span>
                    <select
                      className="input mt-1"
                      value={progress.stage}
                      onChange={e => setProgress(current => ({
                        ...current,
                        stage: Number(e.target.value),
                      }))}
                    >
                      {STATUS_OPTIONS.map((status, stage) => (
                        <option key={status} value={stage}>{status}</option>
                      ))}
                    </select>
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {MILESTONES.map(({ field, label }) => (
                      <label key={field}>
                        <span className="text-sm text-white/70">{label} date and time</span>
                        <input
                          className="input mt-1"
                          type="datetime-local"
                          value={progress[field]}
                          onChange={e => setProgress(current => ({
                            ...current,
                            [field]: e.target.value,
                          }))}
                        />
                        {field !== 'unlockedAt' && (
                          <span className="block text-xs text-white/50 mt-1">
                            Time from unlock: {getElapsedDays(progress.unlockedAt, progress[field])}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>

                  <button
                    className="btn-primary"
                    disabled={saving}
                    onClick={() => saveProgress(b)}
                  >
                    {saving ? 'Saving…' : 'Save mastery'}
                  </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {filteredBrawlers.length === 0 && (
          <p className="py-8 text-center text-sm text-white/50">
            No brawlers match these filters.
          </p>
        )}
      </div>
    </div>
  );
}
