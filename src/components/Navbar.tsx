import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { HeartPulse, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { t } = useTranslation();
  const isDashboard = location.pathname.startsWith('/dashboard');

  if (isDashboard) return null; // Dashboard has its own sidebar

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/features', label: t('nav.features') },
    { to: '/how-it-works', label: t('nav.howItWorks') },
    // { to: '/pricing', label: 'Pricing' },
    // { to: '/about', label: 'About' },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/85 backdrop-blur-xl border-b border-gray-100 shadow-[0_10px_30px_-28px_rgba(15,23,42,0.55)] z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <HeartPulse className="w-8 h-8 text-teal-600 group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold text-gray-900">
              Health<span className="text-teal-600">Sphere</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'text-teal-800 bg-teal-50 ring-1 ring-teal-100'
                    : 'text-gray-600 hover:text-teal-600 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <>
                <Link
                  to={`/dashboard/${user?.role || 'patient'}`}
                  className="btn-primary text-sm !px-4 !py-2"
                >
                  {t('nav.dashboard')}
                </Link>
                <button onClick={logout} className="btn-ghost text-sm">
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost text-sm">
                  {t('nav.login')}
                </Link>
                <Link to="/login" className="btn-primary text-sm !px-4 !py-2">
                  {t('nav.getStarted')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4 border-t border-gray-100 mt-2 pt-4 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  location.pathname === link.to
                    ? 'text-teal-600 bg-teal-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 flex gap-2">
              <LanguageSwitcher className="mr-auto" />
              {isAuthenticated ? (
                <>
                  <Link
                    to={`/dashboard/${user?.role || 'patient'}`}
                    className="btn-primary text-sm !px-4 !py-2 flex-1 text-center"
                    onClick={() => setOpen(false)}
                  >
                    {t('nav.dashboard')}
                  </Link>
                  <button
                    onClick={() => { logout(); setOpen(false); }}
                    className="btn-ghost text-sm"
                  >
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="btn-ghost text-sm flex-1 text-center"
                    onClick={() => setOpen(false)}
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/login"
                    className="btn-primary text-sm !px-4 !py-2 flex-1 text-center"
                    onClick={() => setOpen(false)}
                  >
                    {t('nav.getStarted')}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
