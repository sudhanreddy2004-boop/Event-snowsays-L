/**
 * EventDetails.tsx — StagePass Show Details with Interactive Auditorium Seat Map
 * and Live Server-Side Promo Code Checkout!
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Calendar, MapPin, Users, ArrowLeft, Info,
  CheckCircle, Ticket, X, Tag, DoorOpen, Sparkles,
} from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import AvailabilityBadge from '../components/events/AvailabilityBadge';
import SeatSelector from '../components/booking/SeatSelector';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { formatDate, getErrorMessage } from '../utils/formatters';
import type { Event, PromoPreview, SeatMapData } from '../types';

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [seatMap, setSeatMap] = useState<SeatMapData | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<PromoPreview | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [holdLoading, setHoldLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      const [ev, map] = await Promise.all([
        eventService.getById(id),
        eventService.getSeatMap(id),
      ]);
      setEvent(ev);
      setSeatMap(map);

      const unavailableSet = new Set(
        map.seats.filter((s) => s.status !== 'AVAILABLE').map((s) => s.label)
      );
      setSelectedSeats((prev) => prev.filter((label) => !unavailableSet.has(label)));
    } catch {
      setError('Show or event not found.');
    }
  }, [id]);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
    pollRef.current = setInterval(loadData, 10_000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [loadData]);

  // Clear applied promo if seat selection changes so subtotal stays exact.
  useEffect(() => {
    setAppliedPromo(null);
    setPromoError('');
  }, [selectedSeats]);

  const toggleSeat = (label: string) => {
    setError('');
    setSelectedSeats((prev) => {
      if (prev.includes(label)) return prev.filter((s) => s !== label);
      if (prev.length >= 6) return prev;
      return [...prev, label];
    });
  };

  const handleApplyPromo = async () => {
    if (!id || selectedSeats.length === 0 || !promoInput.trim()) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setPromoError('');
    setPromoLoading(true);
    try {
      const res = await bookingService.previewPromo(id, selectedSeats, promoInput.trim());
      setAppliedPromo(res);
    } catch (err) {
      setAppliedPromo(null);
      setPromoError(getErrorMessage(err));
    } finally {
      setPromoLoading(false);
    }
  };

  const handleHold = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!id || selectedSeats.length === 0) return;

    setError('');
    setSuccess('');
    setHoldLoading(true);
    try {
      await bookingService.createHold(
        id,
        selectedSeats.length,
        selectedSeats,
        appliedPromo?.promo_code ?? undefined
      );
      setSuccess(
        `Seat${selectedSeats.length > 1 ? 's' : ''} ${selectedSeats.join(', ')} locked for 2 minutes! Redirecting to My Holds…`
      );
      setTimeout(() => navigate('/my-holds'), 1400);
    } catch (err) {
      setError(getErrorMessage(err));
      await loadData();
    } finally {
      setHoldLoading(false);
    }
  };

  if (loading) return <Loading message="Loading venue map & live seat tiers…" />;
  if (!event || !seatMap) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <ErrorMessage message={error || 'Show not found.'} />
        <button
          onClick={() => navigate(-1)}
          className="mt-4 flex items-center gap-1.5 text-emerald-700 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>
    );
  }

  const selectedSeatObjects = seatMap.seats.filter((s) => selectedSeats.includes(s.label));
  const subtotal = selectedSeatObjects.reduce((sum, s) => sum + s.price_inr, 0);
  const discount = appliedPromo?.discount_inr ?? 0;
  const finalTotal = Math.max(0, subtotal - discount);
  const isSoldOut = seatMap.available === 0;

  return (
    <div>
      {/* Dark Obsidian Show Header */}
      <div className="stage-hero-bg py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <button
            onClick={() => navigate('/events')}
            className="flex items-center gap-1.5 text-slate-300 hover:text-emerald-300 text-sm mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Explore Shows
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5">
                <AvailabilityBadge available={seatMap.available} capacity={seatMap.capacity} />
                {event.category && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {event.category}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl sm:text-5xl font-display font-bold text-white leading-tight">
                {event.name}
              </h1>

              {event.description && (
                <p className="mt-3 text-slate-300 text-base leading-relaxed max-w-2xl">
                  {event.description}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-5 text-sm text-slate-300">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" /> {formatDate(event.event_date)}
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" /> {event.location}
                </span>
                {event.venue_gate && (
                  <span className="flex items-center gap-2">
                    <DoorOpen className="w-4 h-4 text-amber-400" /> {event.venue_gate}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-400" /> {seatMap.available} / {seatMap.capacity} open
                </span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-6 py-4 text-white flex-shrink-0">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Standard From</p>
              <p className="text-3xl font-black text-amber-300 mt-0.5">₹{event.price_inr ?? 599}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left 7 cols: Auditorium Seat Map */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-600" /> Select Auditorium Seats
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    VIP rows (1.5×) • Prime rows (1.2×) • Standard rows (1.0×)
                  </p>
                </div>
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  Live Sync
                </span>
              </div>

              {seatMap.my_held_seats.length > 0 && (
                <div className="mb-5 bg-teal-50 border border-teal-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-sm text-teal-900">
                  <span>
                    You already hold seat(s): <strong>{seatMap.my_held_seats.join(', ')}</strong>
                  </span>
                  <Link to="/my-holds" className="font-bold text-emerald-700 hover:underline text-xs">
                    Confirm Hold →
                  </Link>
                </div>
              )}

              <SeatSelector
                seats={seatMap.seats}
                selectedSeats={selectedSeats}
                onToggleSeat={toggleSeat}
                onClearSelection={() => setSelectedSeats([])}
              />
            </div>
          </div>

          {/* Right 5 cols: Checkout & Promo Code Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 h-fit">
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-stone-100">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center">
                  <Ticket className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-display font-bold text-slate-900">Order &amp; Promo Checkout</h2>
                  <p className="text-xs text-slate-400">{event.location}</p>
                </div>
              </div>

              {error && <div className="mb-4"><ErrorMessage message={error} /></div>}
              {success && (
                <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3.5 text-sm flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              {/* Selected seat chips */}
              <div className="mb-5">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Selected Seats ({selectedSeats.length})
                </p>

                {selectedSeatObjects.length === 0 ? (
                  <div className="bg-stone-50 border border-dashed border-stone-200 rounded-xl p-4 text-center text-sm text-slate-400">
                    Click seat(s) on the auditorium map to begin.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedSeatObjects.map((seat) => (
                      <button
                        key={seat.label}
                        type="button"
                        onClick={() => toggleSeat(seat.label)}
                        className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold text-xs px-3 py-1.5 rounded-xl hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors"
                      >
                        <span>{seat.label}</span>
                        <span className="opacity-70">({seat.tier})</span>
                        <span className="font-black">₹{seat.price_inr}</span>
                        <X className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Promo Code Input */}
              {selectedSeats.length > 0 && (
                <div className="mb-5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="WELCOME20 / STAGE100"
                        className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-xl text-xs font-bold uppercase focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      disabled={promoLoading || !promoInput.trim()}
                      className="btn-secondary text-xs px-4 py-2"
                    >
                      {promoLoading ? 'Checking…' : 'Apply'}
                    </button>
                  </div>
                  {promoError && <p className="mt-1.5 text-xs text-rose-600 font-medium">{promoError}</p>}
                  {appliedPromo && (
                    <p className="mt-1.5 text-xs text-emerald-700 font-semibold">
                      ✓ {appliedPromo.promo_code} applied ({appliedPromo.description})
                    </p>
                  )}
                </div>
              )}

              {/* Totals */}
              <div className="bg-stone-50 rounded-xl p-4 mb-5 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Seat Subtotal ({selectedSeats.length})</span>
                  <span className="font-semibold">₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Promo Discount ({appliedPromo?.promo_code})</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-black text-slate-900">
                  <span>Total Payable</span>
                  <span>₹{finalTotal}</span>
                </div>
              </div>

              <button
                onClick={handleHold}
                disabled={isSoldOut || holdLoading || (isAuthenticated && selectedSeats.length === 0)}
                className="w-full btn-primary py-3.5 rounded-xl text-sm"
              >
                {holdLoading
                  ? 'Locking seats…'
                  : isSoldOut
                  ? 'Sold Out'
                  : !isAuthenticated
                  ? 'Sign in to Lock Seats'
                  : selectedSeats.length === 0
                  ? 'Select at least 1 seat'
                  : `Hold ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''} (₹${finalTotal}) →`}
              </button>

              <div className="mt-4 flex items-start gap-2 text-xs text-slate-400 bg-stone-50 rounded-xl p-3">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <p>
                  Seats stay exclusively locked for <strong className="text-slate-600">2 minutes</strong>. Confirm inside{' '}
                  <Link to="/my-holds" className="text-emerald-600 hover:underline">My Holds</Link> before expiry.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
