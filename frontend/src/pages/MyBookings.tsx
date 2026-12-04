/**
 * MyBookings.tsx — StagePass Confirmed E-Tickets & Printable Pass Modal.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Calendar, MapPin, Ticket, CheckCircle2, XCircle,
  QrCode, Printer, Tag, DoorOpen, X,
} from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { formatDate, getErrorMessage } from '../utils/formatters';
import type { Booking } from '../types';

function PrintablePassModal({
  booking,
  attendeeName,
  onClose,
}: {
  booking: Booking;
  attendeeName: string;
  onClose: () => void;
}) {
  const paid = booking.final_amount_inr ?? (booking.price_inr ?? 599) * booking.quantity;
  const passCode = `SP-${booking.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-stone-200">
        <div className="bg-slate-950 text-white px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Official StagePass E-Ticket
            </p>
            <h3 className="font-display font-bold text-xl mt-0.5">{booking.event_name}</h3>
          </div>
          <button onClick={onClose} className="no-print p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Attendee</p>
              <p className="font-bold text-slate-900">{attendeeName}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Pass Code</p>
              <p className="font-mono font-bold text-emerald-700">{passCode}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Venue</p>
              <p className="font-semibold text-slate-800">{booking.location}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Entry Gate</p>
              <p className="font-semibold text-slate-800">{booking.venue_gate ?? 'Main Gate'}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Date &amp; Time</p>
              <p className="font-semibold text-slate-800">
                {booking.event_date ? formatDate(booking.event_date) : 'Scheduled'}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400">Total Paid</p>
              <p className="font-black text-slate-900">
                ₹{paid} {booking.promo_code ? `(${booking.promo_code})` : ''}
              </p>
            </div>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase font-bold text-slate-400 mb-1.5">Reserved Seats</p>
              <div className="flex flex-wrap gap-1.5">
                {(booking.seat_numbers ?? [`${booking.quantity} seat(s)`]).map((s) => (
                  <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-black text-xs">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="w-16 h-16 bg-white border border-stone-200 rounded-xl flex items-center justify-center flex-shrink-0">
              <QrCode className="w-11 h-11 text-slate-800" />
            </div>
          </div>

          <div className="no-print flex gap-3 pt-2">
            <button onClick={() => window.print()} className="flex-1 btn-primary text-sm py-3">
              <Printer className="w-4 h-4" /> Print / Save PDF Pass
            </button>
            <button onClick={onClose} className="btn-secondary text-sm py-3 px-5">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketCard({
  booking,
  onCancel,
  onPrint,
}: {
  booking: Booking;
  onCancel?: (id: string) => Promise<void>;
  onPrint?: (booking: Booking) => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const isConfirmed = booking.status === 'CONFIRMED';
  const paid = booking.final_amount_inr ?? (booking.price_inr ?? 599) * booking.quantity;
  const passCode = `SP-${booking.id.slice(0, 8).toUpperCase()}`;

  const handleCancel = async () => {
    if (!onCancel) return;
    if (!window.confirm('Cancel this pass? Your seats will be released immediately.')) return;
    setCancelling(true);
    try { await onCancel(booking.id); }
    finally { setCancelling(false); }
  };

  return (
    <div className={`relative bg-white rounded-2xl overflow-hidden shadow-sm border transition-all card-hover ${
      isConfirmed ? 'border-emerald-200' : 'border-stone-200 opacity-60'
    }`}>
      <div className={`h-1.5 ${isConfirmed ? 'bg-gradient-to-r from-emerald-500 to-amber-500' : 'bg-stone-200'}`} />

      <div className="flex flex-col sm:flex-row">
        <div className="flex-1 p-6">
          <div className="flex items-center gap-2 flex-wrap mb-3">
            {isConfirmed ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed Pass
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-stone-100 text-slate-500 px-3 py-1 rounded-full">
                <XCircle className="w-3.5 h-3.5" /> Cancelled
              </span>
            )}
            <span className="text-xs font-bold bg-stone-100 text-slate-800 px-2.5 py-1 rounded-full">
              ₹{paid} Paid
            </span>
            {booking.promo_code && (
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                <Tag className="w-3 h-3" /> {booking.promo_code}
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-slate-900 text-xl mb-2">
            {booking.event_name ?? 'Show'}
          </h3>

          {booking.seat_numbers && booking.seat_numbers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase mr-1">Seats:</span>
              {booking.seat_numbers.map((seat) => (
                <span key={seat} className="text-xs font-black px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
                  {seat}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-1.5 text-sm text-slate-600">
            {booking.event_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                {formatDate(booking.event_date)}
              </div>
            )}
            {booking.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                {booking.location}
              </div>
            )}
            {booking.venue_gate && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <DoorOpen className="w-4 h-4 text-amber-600 flex-shrink-0" />
                {booking.venue_gate}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Ticket className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span><strong>{booking.quantity}</strong> ticket{booking.quantity !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>

        {/* Right stub */}
        <div className="sm:w-44 flex-shrink-0 relative bg-stone-50">
          <div className="hidden sm:block absolute left-0 top-6 bottom-6 border-l-2 border-dashed border-stone-200" />
          <div className="sm:pl-6 p-6 flex flex-col items-center justify-center gap-2.5 h-full border-t sm:border-t-0 border-dashed border-stone-200">
            <div className="w-16 h-16 bg-white border border-stone-200 rounded-xl flex items-center justify-center">
              <QrCode className="w-10 h-10 text-slate-800" />
            </div>
            <p className="text-[11px] text-slate-500 font-mono font-bold">{passCode}</p>

            {isConfirmed && onPrint && (
              <button
                onClick={() => onPrint(booking)}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-100/70 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Printer className="w-3.5 h-3.5" /> Print Pass
              </button>
            )}

            {isConfirmed && onCancel && (
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="text-xs text-rose-600 hover:text-rose-800 font-semibold transition-colors"
              >
                {cancelling ? 'Cancelling…' : 'Cancel'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [printing, setPrinting] = useState<Booking | null>(null);

  const loadBookings = () => {
    setError('');
    return bookingService.getMyBookings()
      .then(setBookings)
      .catch(() => setError('Could not load your passes.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadBookings(); }, []);

  const handleCancel = async (id: string) => {
    try { await bookingService.cancelBooking(id); loadBookings(); }
    catch (err) { setError(getErrorMessage(err)); }
  };

  if (loading) return <Loading message="Loading your StagePass tickets…" />;

  const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
  const cancelled = bookings.filter((b) => b.status === 'CANCELLED');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">My StagePass Tickets</h1>
          <p className="text-slate-500 mt-1 text-sm">
            {confirmed.length} confirmed · {cancelled.length} cancelled
          </p>
        </div>
        <Link to="/events" className="btn-secondary text-xs px-4 py-2">Explore Shows →</Link>
      </div>

      {error && <div className="mb-6"><ErrorMessage message={error} /></div>}

      {bookings.length === 0 && !error && (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">No passes yet</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-xs mx-auto">
            Browse shows → Pick seats → Confirm to unlock your printable StagePass E-Ticket.
          </p>
          <Link to="/events" className="btn-primary">Explore Shows</Link>
        </div>
      )}

      {confirmed.length > 0 && (
        <section className="mb-8 space-y-5">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirmed E-Tickets</h2>
          {confirmed.map((b) => (
            <TicketCard key={b.id} booking={b} onCancel={handleCancel} onPrint={setPrinting} />
          ))}
        </section>
      )}

      {cancelled.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Cancelled</h2>
          {cancelled.map((b) => <TicketCard key={b.id} booking={b} />)}
        </section>
      )}

      {printing && (
        <PrintablePassModal
          booking={printing}
          attendeeName={user?.name ?? 'Guest'}
          onClose={() => setPrinting(null)}
        />
      )}
    </div>
  );
}
