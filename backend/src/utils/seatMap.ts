/**
 * seatMap.ts — StagePass Auditorium & Live Venue Seat Layout Generator.
 *
 * Uses a 6-seat-per-row theater/stadium layout:
 *   Left Wing (1, 2, 3)  |  AISLE  |  Right Wing (4, 5, 6)
 *
 * Row labels: A, B, C, ... Z, AA, AB...
 * Pricing Tiers:
 *   - Rows 1–2 (A, B): VIP Front Row (1.5x base price)
 *   - Rows 3–5 (C–E):  PRIME Center   (1.2x base price)
 *   - Rows 6+  (F+):   STANDARD       (1.0x base price)
 */

export type SeatTier = 'VIP' | 'PRIME' | 'STANDARD';

export interface SeatDefinition {
  label: string;
  row: number;
  rowLabel: string;
  seatIndex: number;
  tier: SeatTier;
  priceMultiplier: number;
}

function getRowLabel(rowIndexZeroBased: number): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (rowIndexZeroBased < 26) {
    return letters[rowIndexZeroBased];
  }
  const first = letters[Math.floor(rowIndexZeroBased / 26) - 1];
  const second = letters[rowIndexZeroBased % 26];
  return `${first}${second}`;
}

export function getTierForRow(rowNumber: number): { tier: SeatTier; multiplier: number } {
  if (rowNumber <= 2) return { tier: 'VIP', multiplier: 1.5 };
  if (rowNumber <= 5) return { tier: 'PRIME', multiplier: 1.2 };
  return { tier: 'STANDARD', multiplier: 1.0 };
}

export function generateSeatLayout(capacity: number, basePriceInr = 599): Array<SeatDefinition & { price_inr: number }> {
  const seats: Array<SeatDefinition & { price_inr: number }> = [];
  for (let i = 0; i < capacity; i++) {
    const rowIdx = Math.floor(i / 6);
    const row = rowIdx + 1;
    const rowLabel = getRowLabel(rowIdx);
    const seatIndex = (i % 6) + 1;
    const { tier, multiplier } = getTierForRow(row);
    seats.push({
      label: `${rowLabel}${seatIndex}`,
      row,
      rowLabel,
      seatIndex,
      tier,
      priceMultiplier: multiplier,
      price_inr: Math.round(basePriceInr * multiplier),
    });
  }
  return seats;
}

export function generateSeatLabels(capacity: number): string[] {
  return generateSeatLayout(capacity).map((s) => s.label);
}
