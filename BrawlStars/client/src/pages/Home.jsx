import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Home() {
  const [stats, setStats] = useState({ total: 0, mastered: 0 });

  useEffect(() => {
    api.get('/brawlers').then(r => {
      const all = r.data;
      setStats({
        total: all.length,
        mastered: all.filter(b => b.mastered).length,
      });
    });
  }, []);

  return (
    <div className="text-center py-10 space-y-6">
      <h1 className="text-5xl md:text-6xl text-brawl-yellow drop-shadow-[0_3px_0_rgba(0,0,0,0.6)]">
        BRAWL STARS <br /> MASTERY TRACKER
      </h1>
      <p className="text-white/70 max-w-xl mx-auto">
        Record the exact order you mastered each brawler. Track your progress,
        spot gaps, and celebrate your grind.
      </p>

      <div className="flex justify-center gap-6 flex-wrap">
        <div className="card px-6 py-4">
          <p className="text-white/60 text-xs">TOTAL BRAWLERS</p>
          <p className="text-3xl text-brawl-blue">{stats.total}</p>
        </div>
        <div className="card px-6 py-4">
          <p className="text-white/60 text-xs">MASTERED</p>
          <p className="text-3xl text-brawl-yellow">{stats.mastered}</p>
        </div>
      </div>

      <div className="flex justify-center gap-3 flex-wrap pt-4">
        <Link to="/brawlers" className="btn-primary text-lg px-6 py-3">View Brawlers</Link>
        <Link to="/mastered" className="btn-blue text-lg px-6 py-3">My Timeline</Link>
      </div>
    </div>
  );
}