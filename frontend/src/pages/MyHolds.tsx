/**
 * MyHolds.tsx — StagePass Active Holds with Promo Code summary & Circular Countdown.
 */

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, CheckCircle, XCircle, Calendar, MapPin, Clock, Tag } from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import BookingStatus from '../components/booking/BookingStatus';
import { bookingService } from '../services/bookingService';
import { formatDate, getErrorMessage } from '../utils/formatters';
import { useCountdown } from '../hooks/useCountdown';
import type { Hold } from '../types';

function CircularTimer({ expiresAt }: { expiresAt: string }) {
  const { secondsLeft, formatted, isExpired } = useCountdown(expiresAt);
  const TOTAL = 120;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, secondsLeft / TOTAL);
  const strokeDash = pct * circumference;
  const color = isExpired ? '#e11d48' : secondsLeft < 30 ? '#f59e0b' : '#059669';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-24 h-24">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
          <circle cx="44" cy="44" r={radius} fill="none" stroke="#e7e5e4" strokeWidth="6" />
          <circle
            cx="44" cy="44" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - strokeDash}
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xl font-black ${isExpired ? 'text-rose-600' : secondsLeft < 30 ? 'text-amber-600' : 'text-emerald-700'}`}>
            {isExpired ? '0:00' : formatted}
          </span>
          <span className="text-[9px] text-slate-400 font-bold mt-0.5">
            {isExpired ? 'EXPIRED' : 'LEFT'}
          </span>
        </div>
      </div>
    </div>
  );
}

function HoldRow({ hold, onRefresh }: { hold: Hold; onRefresh: () => void }) {
  const idempotencyKey = useRef(crypto.randomUUID());
  const { isExpired } = useCountdown(hold.expires_at);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const payable = hold.final_amount_inr ?? (hold.price_inr ?? 599) * hold.quantity;

  const handleConfirm = async () => {
    setError('');
    setConfirmLoading(true);
    try {
      await bookingService.confirmBooking(hold.id, idempotencyKey.current);
      setConfirmed(true);
      setTimeout(onRefresh, 1200);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Release these locked venue seats?')) return;
    setError('');
    setCancelLoading(true);
    try {
      await bookingService.cancelHold(hold.id);
      onRefresh();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancelLoading(false);
    }
  };

  if (confirmed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex items-center gap-3 text-emerald-800 animate-fade-in">
        <CheckCircle className="w-6 h-6 flex-shrink-0" />
        <p className="font-semibold">StagePass issued! Updating your holds…</p>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-all ${isExpired ? 'border-rose-200 opacity-70' : 'border-stone-200'}`}>
      <div className={`h-1.5 ${isExpired ? 'bg-rose-400' : 'bg-gradient-to-r from-emerald-500 to-amber-500'}`} />

      <div className="p-6 flex flex-col sm:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <BookingStatus status={hold.status} />
            <span className="text-xs font-bold bg-stone-100 text-slate-800 px-2.5 py-0.5 rounded-full">
              ₹{payable} payable
            </span>
            {hold.promo_code && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                <Tag className="w-3 h-3" /> {hold.promo_code} (-₹{hold.discount_inr ?? 0})
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-slate-900 text-xl mb-2">
            {hold.event_name ?? 'Show'}
          </h3>

          {hold.seat_numbers && hold.seat_numbers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              <span className="text-xs font-semibold text-slate-500 mr-1">Seats locked:</span>
              {hold.seat_numbers.map((seat) => (
                <span key={seat} className="text-xs font-black bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-0.5 rounded-lg">
                  {seat}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-1.5 text-sm text-slate-500">
            {hold.event_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600 flex-shrink-0" /> {formatDate(hold.event_date)}
              </div>
            )}
            {hold.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" /> {hold.location}
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              Expires at {new Date(hold.expires_at).toLocaleTimeString()}
            </div>
          </div>

          {error && <div className="mt-3"><ErrorMessage message={error} /></div>}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleConfirm}
              disabled={isExpired || confirmLoading || cancelLoading}
              className="btn-primary text-sm"
            >
              <CheckCircle className="w-4 h-4" />
              {confirmLoading ? 'Issuing Pass…' : `Confirm & Issue Pass (₹${payable})`}
            </button>
            <button
              onClick={handleCancel}
              disabled={cancelLoading || confirmLoading}
              className="btn-secondary text-sm text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"
            >
              <XCircle className="w-4 h-4" />
              {cancelLoading ? 'Releasing…' : 'Release Seats'}
            </button>
          </div>
        </div>

        <div className="flex-shrink-0 flex items-center justify-center sm:justify-end">
          <CircularTimer expiresAt={hold.expires_at} />
        </div>
      </div>
    </div>
  );
}

export default function MyHolds() {
  const [holds, setHolds] = useState<Hold[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHolds = () => {
    setError('');
    return bookingService.getMyHolds()
      .then(setHolds)
      .catch(() => setError('Could not load holds.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadHolds(); }, []);

  const activeHolds = holds.filter((h) => h.status === 'ACTIVE');

  if (loading) return <Loading message="Loading your held seats…" />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">My Held Seats</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {activeHolds.length > 0
              ? `${activeHolds.length} active hold${activeHolds.length > 1 ? 's' : ''} — confirm before time runs out.`
              : 'No seats currently held.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/my-bookings" className="btn-secondary text-xs px-4 py-2">My Passes</Link>
          <Link to="/events" className="btn-primary text-xs px-4 py-2">Explore Shows</Link>
        </div>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {activeHolds.length > 0 ? (
        <div className="space-y-5">
          {activeHolds.map((hold) => (
            <HoldRow key={hold.id} hold={hold} onRefresh={loadHolds} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
            <Ticket className="w-8 h-8 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">No active seat holds</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
            Pick auditorium seats on any live show and confirm them here within 2 minutes.
          </p>
          <Link to="/events" className="btn-primary">Explore Shows</Link>
        </div>
      )}
    </div>
  );
}
