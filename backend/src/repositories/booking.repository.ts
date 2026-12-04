/**
 * booking.repository.ts — Database operations for the bookings table.
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';

export interface Booking {
  id: string;
  user_id: string;
  event_id: string;
  hold_id: string;
  quantity: number;
  seat_numbers: string[] | null;
  promo_code: string | null;
  discount_inr: number;
  final_amount_inr: number | null;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: Date;
  updated_at: Date;
  // Joined fields:
  event_name?: string;
  event_date?: Date;
  location?: string;
  venue_gate?: string | null;
  price_inr?: number;
  category?: string;
}

export const bookingRepository = {
  async create(
    client: PoolClient,
    data: {
      userId: string;
      eventId: string;
      holdId: string;
      quantity: number;
      seatNumbers?: string[] | null;
      promoCode?: string | null;
      discountInr?: number;
      finalAmountInr?: number | null;
    }
  ): Promise<Booking> {
    const result = await client.query<Booking>(`
      INSERT INTO bookings (
        user_id, event_id, hold_id, quantity, seat_numbers, promo_code, discount_inr, final_amount_inr
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `, [
      data.userId,
      data.eventId,
      data.holdId,
      data.quantity,
      data.seatNumbers && data.seatNumbers.length > 0 ? data.seatNumbers : null,
      data.promoCode ?? null,
      data.discountInr ?? 0,
      data.finalAmountInr ?? null,
    ]);
    return result.rows[0];
  },

  async findById(id: string): Promise<Booking | null> {
    const { rows } = await query<Booking>(
      'SELECT * FROM bookings WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  async findByHoldId(holdId: string): Promise<Booking | null> {
    const { rows } = await query<Booking>(
      'SELECT * FROM bookings WHERE hold_id = $1',
      [holdId]
    );
    return rows[0] ?? null;
  },

  async findByUser(userId: string): Promise<Booking[]> {
    const { rows } = await query<Booking>(`
      SELECT
        b.*,
        e.name AS event_name,
        e.event_date,
        e.location,
        e.venue_gate,
        e.price_inr,
        e.category
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `, [userId]);
    return rows;
  },

  async findConfirmedSeatsForEvent(
    client: PoolClient,
    eventId: string
  ): Promise<Array<{ quantity: number; seat_numbers: string[] | null }>> {
    const result = await client.query<{
      quantity: number;
      seat_numbers: string[] | null;
    }>(`
      SELECT quantity, seat_numbers
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);
    return result.rows;
  },

  async sumConfirmedQuantity(client: PoolClient, eventId: string): Promise<number> {
    const result = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM bookings
      WHERE event_id = $1
        AND status = 'CONFIRMED'
    `, [eventId]);
    return parseInt(result.rows[0].total, 10);
  },

  async cancel(client: PoolClient, bookingId: string): Promise<Booking | null> {
    const result = await client.query<Booking>(`
      UPDATE bookings SET status = 'CANCELLED' WHERE id = $1 RETURNING *
    `, [bookingId]);
    return result.rows[0] ?? null;
  },
};
