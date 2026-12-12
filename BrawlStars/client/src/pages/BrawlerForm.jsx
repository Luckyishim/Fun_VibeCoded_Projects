import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const RARITIES = ['Common', 'Rare', 'Super Rare', 'Epic', 'Mythic', 'Legendary'];

const EMPTY = {
  name: '', rarity: 'Common', classType: 'Damage Dealer',
  unlocked: true, mastered: true, masteryRank: 1,
  unlockedAt: null, mastery1At: null, mastery2At: null, mastery3At: null, notes: '',
};

const getStage = (form) => {
  const rank = Number(form.masteryRank) || 0;
  if (rank > 0) return rank + 1;
  if (form.mastered) return 2;
  return form.unlocked ? 1 : 0;
};

export default function BrawlerForm({ edit = false }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (edit && id) {
      api.get(`/brawlers/${id}`).then(r => setForm(r.data));
    }
  }, [edit, id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const stage = getStage(form);
    const payload = {
      ...form,
      unlocked: stage > 0,
      masteryRank: Math.max(0, stage - 1),
      mastered: stage > 1,
    };
    try {
      if (edit) await api.put(`/brawlers/${id}`, payload);
      else      await api.post('/brawlers', payload);
      nav('/brawlers');
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="text-3xl">{edit ? 'Edit Brawler' : 'Add Brawler'}</h1>

      <form onSubmit={submit} className="card p-5 space-y-4">
        <div>
          <label className="text-sm text-white/70">Name</label>
          <input className="input mt-1" value={form.name}
                 onChange={e => set('name', e.target.value)} required />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-white/70">Rarity</label>
            <select className="input mt-1" value={form.rarity}
                    onChange={e => set('rarity', e.target.value)}>
              {RARITIES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-white/70">Class</label>
            <input className="input mt-1" value={form.classType}
                   onChange={e => set('classType', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm text-white/70">Mastery status</label>
          <select
            className="input mt-1"
            value={getStage(form)}
            onChange={e => {
              const stage = Number(e.target.value);
              setForm(current => ({
                ...current,
                unlocked: stage > 0,
                masteryRank: Math.max(0, stage - 1),
                mastered: stage > 1,
              }));
            }}
          >
            <option value={0}>Not Unlocked</option>
            <option value={1}>Unlocked</option>
            <option value={2}>1st Tier</option>
            <option value={3}>2nd Tier</option>
            <option value={4}>3rd Tier</option>
          </select>
        </div>

        <div>
          <label className="text-sm text-white/70">Notes</label>
          <textarea className="input mt-1" rows={3} value={form.notes}
                    onChange={e => set('notes', e.target.value)} />
        </div>

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-2">
          <button className="btn-primary" disabled={busy}>
            {busy ? 'Saving…' : edit ? 'Save changes' : 'Create'}
          </button>
          <button type="button" className="btn-ghost" onClick={() => nav('/brawlers')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}