import { NavLink } from 'react-router-dom';

const links = [
  { to: '/',         label: 'Home' },
  { to: '/brawlers', label: 'Brawlers' },
  { to: '/mastered', label: 'Mastered' },
  { to: '/stats',    label: 'Stats' },
  { to: '/admin',    label: 'Admin' },
];

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 bg-brawl-dark/90 backdrop-blur border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        <NavLink to="/" className="text-2xl text-brawl-yellow tracking-wide">
          🏆 BRAWL MASTERY
        </NavLink>
        <div className="flex gap-1 md:gap-2 flex-wrap">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `btn-ghost text-sm ${isActive ? 'bg-brawl-yellow !text-black' : ''}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}