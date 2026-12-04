/**
 * SeatSelector.tsx — StagePass Interactive Tiered Auditorium Seat Map.
 *
 * Features:
 *   - Curved STAGE / SCREEN spotlight header
 *   - 6 seats per row (Left Wing 1–3 | CENTER AISLE | Right Wing 4–6)
 *   - 3 visual pricing tiers: VIP (Amber), PRIME (Emerald), STANDARD (Teal/Slate)
 *   - Real-time states: AVAILABLE, SELECTED, HELD, MINE, BOOKED
 */

import { Crown, Lock, Clock, Check, Sparkles } from 'lucide-react';
import type { SeatMapItem, SeatTier } from '../../types';

interface SeatSelectorProps {
  seats: SeatMapItem[];
  selectedSeats: string[];
  onToggleSeat: (label: string) => void;
  onClearSelection?: () => void;
  maxSelectable?: number;
}

const TIER_STYLES: Record<SeatTier, { border: string; badge: string; label: string }> = {
  VIP: {
    border: 'border-amber-400 hover:border-amber-500 hover:bg-amber-50 text-amber-900',
    badge: 'bg-amber-100 text-amber-800',
    label: 'VIP Front (1.5×)',
  },
  PRIME: {
    border: 'border-emerald-400 hover:border-emerald-600 hover:bg-emerald-50 text-emerald-900',
    badge: 'bg-emerald-100 text-emerald-800',
    label: 'Prime Center (1.2×)',
  },
  STANDARD: {
    border: 'border-teal-300 hover:border-teal-600 hover:bg-teal-50 text-slate-800',
    badge: 'bg-slate-100 text-slate-700',
    label: 'Standard (1×)',
  },
};

export default function SeatSelector({
  seats,
  selectedSeats,
  onToggleSeat,
  onClearSelection,
  maxSelectable = 6,
}: SeatSelectorProps) {
  const rowsMap = new Map<number, { rowLabel: string; tier: SeatTier; price: number; items: SeatMapItem[] }>();
  for (const s of seats) {
    if (!rowsMap.has(s.row)) {
      rowsMap.set(s.row, { rowLabel: s.rowLabel, tier: s.tier, price: s.price_inr, items: [] });
    }
    rowsMap.get(s.row)!.items.push(s);
  }
  const rows = Array.from(rowsMap.entries()).sort((a, b) => a[0] - b[0]);

  const selectedSet = new Set(selectedSeats);
  const availableCount = seats.filter((s) => s.status === 'AVAILABLE').length;
  const availableVip = seats.filter((s) => s.status === 'AVAILABLE' && s.tier === 'VIP');

  const renderSeat = (seat: SeatMapItem | undefined) => {
    if (!seat) return <div className="w-10 h-10 sm:w-11 sm:h-11" />;

    const isSelected = selectedSet.has(seat.label);
    const isBooked = seat.status === 'BOOKED';
    const isHeld = seat.status === 'HELD';
    const isMine = seat.status === 'MINE';
    const isDisabled = isBooked || isHeld || isMine || (!isSelected && selectedSeats.length >= maxSelectable);

    let cls = `bg-white border-2 ${TIER_STYLES[seat.tier].border} shadow-xs cursor-pointer hover:-translate-y-0.5`;
    if (isSelected) {
      cls =
        'bg-gradient-to-br from-emerald-600 to-teal-600 border-2 border-emerald-700 text-white shadow-md shadow-emerald-200 -translate-y-0.5 cursor-pointer';
    } else if (isBooked) {
      cls = 'bg-slate-200 border-2 border-slate-300 text-slate-400 cursor-not-allowed';
    } else if (isMine) {
      cls = 'bg-teal-100 border-2 border-teal-500 text-teal-800 cursor-not-allowed';
    } else if (isHeld) {
      cls = 'bg-orange-100 border-2 border-orange-400 text-orange-700 cursor-not-allowed';
    } else if (selectedSeats.length >= maxSelectable) {
      cls = 'bg-slate-50 border-2 border-slate-200 text-slate-400 cursor-not-allowed opacity-60';
    }

    const tooltip = isBooked
      ? `${seat.label} • Booked`
      : isMine
      ? `${seat.label} • Your Active Hold`
      : isHeld
      ? `${seat.label} • Held by another guest`
      : `${seat.label} • ${seat.tier} • ₹${seat.price_inr}`;

    return (
      <button
        key={seat.label}
        type="button"
        disabled={isDisabled}
        onClick={() => onToggleSeat(seat.label)}
        title={tooltip}
        aria-label={tooltip}
        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-lg flex flex-col items-center justify-center transition-all duration-150 select-none ${cls}`}
      >
        <span className="text-[11px] font-extrabold leading-none">{seat.label}</span>
        <span className="mt-0.5">
          {isSelected ? (
            <Check className="w-2.5 h-2.5 text-white" />
          ) : isBooked ? (
            <Lock className="w-2.5 h-2.5 text-slate-400" />
          ) : isHeld || isMine ? (
            <Clock className="w-2.5 h-2.5" />
          ) : seat.tier === 'VIP' ? (
            <Crown className="w-2.5 h-2.5 text-amber-500" />
          ) : (
            <span className="text-[8px] font-bold opacity-60">₹{seat.price_inr}</span>
          )}
        </span>
      </button>
    );
  };

  return (
    <div>
      {/* Tier & Status Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-amber-400 bg-white inline-block" />
            VIP
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-emerald-400 bg-white inline-block" />
            Prime
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-teal-300 bg-white inline-block" />
            Standard
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-emerald-700 bg-emerald-600 inline-block" />
            Selected ({selectedSeats.length})
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-orange-400 bg-orange-100 inline-block" />
            Held
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded border-2 border-slate-300 bg-slate-200 inline-block" />
            Booked
          </span>
        </div>

        <div className="flex items-center gap-2">
          {availableVip.length > 0 && selectedSeats.length < maxSelectable && (
            <button
              type="button"
              onClick={() => {
                const nextVip = availableVip.find((s) => !selectedSet.has(s.label));
                if (nextVip) onToggleSeat(nextVip.label);
              }}
              className="text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Quick VIP Seat
            </button>
          )}
          {selectedSeats.length > 0 && onClearSelection && (
            <button
              type="button"
              onClick={onClearSelection}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Venue Auditorium Frame */}
      <div className="bg-slate-950 rounded-3xl p-4 sm:p-6 text-white shadow-xl border border-slate-800">
        {/* Glowing curved stage */}
        <div className="max-w-md mx-auto mb-7 text-center">
          <div className="h-3 bg-gradient-to-r from-emerald-400 via-amber-300 to-emerald-400 rounded-t-full shadow-[0_6px_28px_rgba(52,211,153,0.55)]" />
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-300/80">
            MAIN STAGE • PERFORMANCE DECK
          </p>
        </div>

        {/* Seat rows */}
        <div className="space-y-3 overflow-x-auto pb-2">
          {rows.map(([rowNum, info]) => {
            const sorted = [...info.items].sort((a, b) => a.seatIndex - b.seatIndex);
            const leftWing = [1, 2, 3].map((idx) => sorted.find((s) => s.seatIndex === idx));
            const rightWing = [4, 5, 6].map((idx) => sorted.find((s) => s.seatIndex === idx));

            return (
              <div key={rowNum} className="flex items-center justify-center gap-2 sm:gap-3 min-w-[330px]">
                <span className="w-7 text-right text-[11px] font-bold text-slate-400 select-none">
                  {info.rowLabel}
                </span>

                <div className="flex gap-1.5">
                  {leftWing.map((s) => renderSeat(s))}
                </div>

                {/* Center Aisle */}
                <div className="w-5 sm:w-8 flex items-center justify-center">
                  <span className="w-px h-6 bg-white/10" />
                </div>

                <div className="flex gap-1.5">
                  {rightWing.map((s) => renderSeat(s))}
                </div>

                <span className={`hidden sm:inline-block text-[9px] font-bold px-2 py-0.5 rounded-full w-20 text-center ${TIER_STYLES[info.tier].badge}`}>
                  {info.tier} ₹{info.price}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-center text-[11px] text-slate-400">
          {availableCount} of {seats.length} seats open • Select up to {maxSelectable} seats per hold
        </p>
      </div>
    </div>
  );
}
