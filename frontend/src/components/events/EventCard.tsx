/**
 * EventCard.tsx — StagePass Live Show / Event Card with Category Badge,
 * Starting Tier Fare, Wishlist Heart Toggle, and Live Seat Meter.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Event } from '../../types';
import { Calendar, MapPin, Users, ArrowRight, Heart, DoorOpen } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import AvailabilityBadge from './AvailabilityBadge';
import { getSavedShowIds, toggleSavedShowId } from '../../utils/wishlist';

const CATEGORY_STYLES: Record<string, { header: string; pill: string; label: string }> = {
  CONCERT: {
    header: 'from-emerald-700 via-teal-800 to-slate-900',
    pill: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    label: 'Concert',
  },
  COMEDY: {
    header: 'from-amber-600 via-orange-700 to-stone-900',
    pill: 'bg-amber-400/20 text-amber-200 border-amber-400/30',
    label: 'Comedy',
  },
  SUMMIT: {
    header: 'from-teal-700 via-emerald-800 to-zinc-900',
    pill: 'bg-teal-400/20 text-teal-200 border-teal-400/30',
    label: 'Tech Summit',
  },
  THEATER: {
    header: 'from-rose-700 via-stone-800 to-slate-950',
    pill: 'bg-rose-400/20 text-rose-200 border-rose-400/30',
    label: 'Theater',
  },
  WORKSHOP: {
    header: 'from-stone-700 via-emerald-900 to-slate-950',
    pill: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    label: 'Workshop',
  },
};

interface EventCardProps {
  event: Event;
  onWishlistChange?: () => void;
}

export default function EventCard({ event, onWishlistChange }: EventCardProps) {
  const [saved, setSaved] = useState<boolean>(() => getSavedShowIds().includes(event.id));

  const catKey = (event.category ?? 'CONCERT').toUpperCase();
  const style = CATEGORY_STYLES[catKey] ?? CATEGORY_STYLES.CONCERT;
  const filledPct = Math.round(((event.capacity - event.available) / event.capacity) * 100);
  const isSoldOut = event.available === 0;
  const isUrgent = event.available > 0 && event.available <= event.capacity * 0.15;
  const basePrice = event.price_inr ?? 599;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleSavedShowId(event.id);
    setSaved(updated.includes(event.id));
    onWishlistChange?.();
  };

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-stone-200 card-hover shadow-sm flex flex-col h-full">
      {/* Dark editorial top header */}
      <div className={`bg-gradient-to-br ${style.header} px-6 pt-5 pb-6 relative overflow-hidden`}>
        <div className="relative flex items-center justify-between gap-2">
          <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${style.pill}`}>
            {style.label}
          </span>

          <div className="flex items-center gap-2">
            <AvailabilityBadge available={event.available} capacity={event.capacity} />
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={saved ? 'Remove from saved shows' : 'Save show to wishlist'}
              className={`p-1.5 rounded-full border transition-all ${
                saved
                  ? 'bg-rose-500 border-rose-400 text-white'
                  : 'bg-white/10 border-white/20 text-white/75 hover:text-white hover:bg-white/20'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        <h3 className="relative mt-4 text-white font-display font-bold text-xl leading-snug line-clamp-2 group-hover:text-emerald-300 transition-colors">
          {event.name}
        </h3>

        <div className="relative mt-4 flex items-center justify-between text-xs text-white/75">
          <span>From <strong className="text-amber-300 text-sm">₹{basePrice}</strong></span>
          <span>{filledPct}% filled</span>
        </div>
        <div className="relative mt-1.5 h-1.5 bg-white/15 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              isSoldOut ? 'bg-rose-400' : isUrgent ? 'bg-amber-400' : 'bg-emerald-400'
            }`}
            style={{ width: `${filledPct}%` }}
          />
        </div>
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        {event.description && (
          <p className="text-slate-500 text-sm leading-relaxed mb-4 line-clamp-2">
            {event.description}
          </p>
        )}

        <div className="space-y-2 flex-1 text-sm text-slate-600">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="line-clamp-1">{formatDate(event.event_date)}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          {event.venue_gate && (
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <DoorOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span className="line-clamp-1">{event.venue_gate}</span>
            </div>
          )}
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              <strong className={isSoldOut ? 'text-rose-600' : isUrgent ? 'text-amber-600' : 'text-emerald-700'}>
                {event.available}
              </strong>
              {' '}/ {event.capacity} seats left
            </span>
          </div>
        </div>

        <Link
          to={`/events/${event.id}`}
          className={`mt-5 w-full flex items-center justify-center gap-2 font-bold py-2.5 px-4 rounded-xl text-sm transition-all ${
            isSoldOut ? 'bg-slate-100 text-slate-400 cursor-default' : 'btn-primary'
          }`}
          onClick={isSoldOut ? (e) => e.preventDefault() : undefined}
        >
          {isSoldOut ? 'Sold Out' : 'Pick Venue Seats'}
          {!isSoldOut && <ArrowRight className="w-4 h-4" />}
        </Link>
      </div>
    </article>
  );
}
