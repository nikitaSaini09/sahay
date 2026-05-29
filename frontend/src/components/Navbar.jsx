import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/add-child', label: 'Add Child' },
  { to: '/log-week', label: 'Log Assessment' },
  { to: '/chat', label: 'AI Consultant' },
  { to: '/analytics', label: 'Progress Report' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { logout, user } = useAuth();

  return (
    <nav className="sticky top-0 z-50 bg-earth-linen border-b border-earth-sand transition-luxury">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="font-serif text-2xl text-brand-moss transition-luxury hover:text-brand-sage">
          SAHAY
        </Link>

        <div className="hidden lg:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-medium transition-luxury ${
                location.pathname === l.to
                  ? 'text-brand-emerald'
                  : 'text-brand-moss hover:text-brand-sage'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={logout}
            className="text-sm text-brand-moss/70 hover:text-brand-moss transition-luxury"
          >
            Sign out
          </button>
        </div>

        <button
          type="button"
          className="lg:hidden p-2 text-brand-moss"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-earth-sand bg-earth-linen w-full">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block px-6 py-3 text-brand-moss border-b border-earth-sand/50 transition-luxury hover:bg-earth-beige"
            >
              {l.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => { logout(); setOpen(false); }}
            className="block w-full text-left px-6 py-3 text-brand-moss/70"
          >
            Sign out ({user?.name || user?.email})
          </button>
        </div>
      )}
    </nav>
  );
}
