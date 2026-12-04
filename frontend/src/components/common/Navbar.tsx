/**
 * Navbar.tsx — StagePass Dark Obsidian Top Navigation Bar.
 */

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  Sparkles, Menu, X, Ticket, BookOpen, LogOut,
  User, PlusCircle, LayoutDashboard, ChevronDown, Compass,
} from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, isOrganizer, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const navLink = (path: string, label: string, icon: React.ReactNode) => (
    <Link
      to={path}
      className={`flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-full transition-all ${
        isActive(path)
          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
          : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
      }`}
    >
      {icon} {label}
    </Link>
  );

  return (
    <>
      <nav className="bg-slate-950/95 backdrop-blur-md sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-950 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-slate-950" />
              </div>
              <span className="font-display font-bold text-xl text-white tracking-tight">
                Stage<span className="text-emerald-400">Pass</span>
              </span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1.5">
              {navLink('/events', 'Explore Shows', <Compass className="w-4 h-4" />)}
              {isAuthenticated && !isOrganizer && (
                <>
                  {navLink('/my-holds', 'My Holds', <Ticket className="w-4 h-4" />)}
                  {navLink('/my-bookings', 'My Passes', <BookOpen className="w-4 h-4" />)}
                  {navLink('/dashboard', 'Dashboard', <LayoutDashboard className="w-4 h-4" />)}
                </>
              )}
              {isOrganizer && (
                <>
                  {navLink('/organizer', 'Curator Studio', <LayoutDashboard className="w-4 h-4" />)}
                  {navLink('/create-event', 'Publish Show', <PlusCircle className="w-4 h-4" />)}
                </>
              )}
            </div>

            {/* Auth area */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-white transition-colors px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-slate-950 text-xs font-extrabold">
                      {user?.name[0]?.toUpperCase()}
                    </div>
                    <span>{user?.name.split(' ')[0]}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-900 rounded-2xl shadow-2xl border border-white/10 py-2 z-50 animate-fade-in">
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-emerald-300 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4" /> Account Profile
                      </Link>
                      <div className="border-t border-white/10 my-1" />
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-slate-300 hover:text-white transition-colors px-3 py-1.5"
                  >
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm px-5 py-2 rounded-full">
                    Join Free
                  </Link>
                </>
              )}
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 rounded-xl text-slate-300 hover:bg-white/10 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className="relative ml-auto w-72 h-full bg-slate-950 text-white shadow-2xl flex flex-col py-6 px-5 overflow-y-auto animate-slide-right border-l border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <Link to="/" className="flex items-center gap-2 mb-8" onClick={() => setMobileOpen(false)}>
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                Stage<span className="text-emerald-400">Pass</span>
              </span>
            </Link>

            <div className="space-y-1 flex-1">
              {[
                { to: '/events', icon: <Compass className="w-4 h-4" />, label: 'Explore Shows' },
                ...(isAuthenticated && !isOrganizer
                  ? [
                      { to: '/my-holds', icon: <Ticket className="w-4 h-4" />, label: 'My Holds' },
                      { to: '/my-bookings', icon: <BookOpen className="w-4 h-4" />, label: 'My Passes' },
                      { to: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
                    ]
                  : []),
                ...(isOrganizer
                  ? [
                      { to: '/organizer', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Curator Studio' },
                      { to: '/create-event', icon: <PlusCircle className="w-4 h-4" />, label: 'Publish Show' },
                    ]
                  : []),
                ...(isAuthenticated
                  ? [{ to: '/profile', icon: <User className="w-4 h-4" />, label: 'Profile' }]
                  : []),
              ].map(({ to, icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive(to) ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-300 hover:bg-white/5'
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  {icon} {label}
                </Link>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    className="block text-center py-2.5 text-sm font-semibold text-slate-200 border border-white/15 rounded-xl hover:bg-white/5"
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="block btn-primary text-center text-sm"
                    onClick={() => setMobileOpen(false)}
                  >
                    Join Free
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {userMenuOpen && (
        <div className="fixed inset-0 z-30" onClick={() => setUserMenuOpen(false)} />
      )}
    </>
  );
}
