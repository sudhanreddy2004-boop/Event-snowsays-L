/**
 * DashboardSidebar.tsx — StagePass Sidebar Navigation.
 */

import { NavLink } from 'react-router-dom';
import { BookOpen, Compass, LayoutDashboard, PlusCircle, Ticket, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface LinkItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const USER_LINKS: LinkItem[] = [
  { to: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
  { to: '/events', icon: <Compass className="w-4 h-4" />, label: 'Explore Shows' },
  { to: '/my-holds', icon: <Ticket className="w-4 h-4" />, label: 'My Holds' },
  { to: '/my-bookings', icon: <BookOpen className="w-4 h-4" />, label: 'My Passes' },
  { to: '/profile', icon: <User className="w-4 h-4" />, label: 'Profile' },
];

const ORGANIZER_LINKS: LinkItem[] = [
  { to: '/organizer', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Curator Studio' },
  { to: '/create-event', icon: <PlusCircle className="w-4 h-4" />, label: 'Publish Show' },
  { to: '/events', icon: <Compass className="w-4 h-4" />, label: 'All Shows' },
  { to: '/profile', icon: <User className="w-4 h-4" />, label: 'Profile' },
];

export default function DashboardSidebar() {
  const { isOrganizer } = useAuth();
  const links = isOrganizer ? ORGANIZER_LINKS : USER_LINKS;

  return (
    <aside className="w-56 flex-shrink-0 hidden md:block">
      <nav className="bg-white border border-stone-200 rounded-2xl p-3 space-y-1 shadow-xs">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                  : 'text-slate-600 hover:bg-stone-50 hover:text-slate-900'
              }`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
