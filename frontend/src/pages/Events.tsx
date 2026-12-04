/**
 * Events.tsx — StagePass Explore Shows Page.
 * Features:
 *   - Category filter tabs (All, Concerts, Comedy, Tech Summits, Workshops, Theater)
 *   - Saved / Wishlist toggle filter ("Saved Only")
 *   - Sort dropdown (Soonest, Price Low-High, Most Available)
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Heart, ArrowUpDown } from 'lucide-react';
import EventGrid from '../components/events/EventGrid';
import ErrorMessage from '../components/common/ErrorMessage';
import { eventService } from '../services/eventService';
import { getSavedShowIds } from '../utils/wishlist';
import type { Event } from '../types';

const CATEGORY_TABS = [
  { key: 'ALL', label: 'All Shows' },
  { key: 'CONCERT', label: 'Concerts' },
  { key: 'COMEDY', label: 'Comedy' },
  { key: 'SUMMIT', label: 'Tech Summits' },
  { key: 'WORKSHOP', label: 'Workshops' },
  { key: 'THEATER', label: 'Theater' },
];

export default function Events() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState(searchParams.get('category')?.toUpperCase() || 'ALL');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'avail'>('date');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => getSavedShowIds());

  useEffect(() => {
    eventService
      .getAll()
      .then(setEvents)
      .catch(() => setError('Could not load shows. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  const refreshWishlist = () => setSavedIds(getSavedShowIds());

  const displayed = events
    .filter((ev) => {
      const catMatch = category === 'ALL' || (ev.category ?? '').toUpperCase() === category;
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        ev.name.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        (ev.description ?? '').toLowerCase().includes(q);
      const wishlistMatch = !savedOnly || savedIds.includes(ev.id);
      return catMatch && searchMatch && wishlistMatch;
    })
    .sort((a, b) => {
      if (sortBy === 'price') return (a.price_inr ?? 599) - (b.price_inr ?? 599);
      if (sortBy === 'avail') return b.available - a.available;
      return new Date(a.event_date).getTime() - new Date(b.event_date).getTime();
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
          Explore Live Shows &amp; Summits
        </h1>
        <p className="mt-1 text-slate-500 text-sm">
          Filter by category, save favorites to your wishlist, and pick tiered auditorium seats.
        </p>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-5">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setCategory(tab.key)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              category === tab.key
                ? 'bg-slate-950 text-emerald-300 shadow-sm'
                : 'bg-white border border-stone-200 text-slate-600 hover:border-emerald-400 hover:text-emerald-700'
            }`}
          >
            {tab.label}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setSavedOnly(!savedOnly)}
          className={`ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all ${
            savedOnly
              ? 'bg-rose-500 border-rose-500 text-white'
              : 'bg-white border-stone-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${savedOnly ? 'fill-white' : ''}`} />
          Saved ({savedIds.length})
        </button>
      </div>

      {/* Search & Sort bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search concerts, venues, cities, or workshops…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="date">Soonest Date</option>
            <option value="price">Lowest Price</option>
            <option value="avail">Most Seats Open</option>
          </select>
        </div>
      </div>

      {!loading && !error && (
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-5">
          Showing {displayed.length} of {events.length} events
        </p>
      )}

      <div onClick={refreshWishlist}>
        <EventGrid
          events={displayed}
          loading={loading}
          emptyMessage={
            savedOnly
              ? 'No saved shows yet — click the heart icon on any card to bookmark it.'
              : 'No shows match your filters.'
          }
        />
      </div>
    </div>
  );
}
