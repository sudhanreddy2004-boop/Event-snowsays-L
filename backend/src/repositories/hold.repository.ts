/**
 * hold.repository.ts — Database operations for the holds table.
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';
import { config } from '../config/env';

export interface Hold {
  id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  seat_numbers: string[] | null;
  promo_code: string | null;
  discount_inr: number;
  final_amount_inr: number | null;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: Date;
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

export const holdRepository = {
  async create(
    client: PoolClient,
    data: {
      userId: string;
      eventId: string;
      quantity: number;
      seatNumbers?: string[] | null;
      promoCode?: string | null;
      discountInr?: number;
      finalAmountInr?: number | null;
    }
  ): Promise<Hold> {
    const result = await client.query<Hold>(`
      INSERT INTO holds (
        user_id, event_id, quantity, seat_numbers, promo_code, discount_inr, final_amount_inr, expires_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, NOW() + INTERVAL '1 minute' * $8)
      RETURNING *
    `, [
      data.userId,
      data.eventId,
      data.quantity,
      data.seatNumbers && data.seatNumbers.length > 0 ? data.seatNumbers : null,
      data.promoCode ?? null,
      data.discountInr ?? 0,
      data.finalAmountInr ?? null,
      config.holdTtlMinutes,
    ]);
    return result.rows[0];
  },

  async findById(id: string): Promise<Hold | null> {
    const { rows } = await query<Hold>(
      'SELECT * FROM holds WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  async findByIdForUpdate(client: PoolClient, id: string): Promise<Hold | null> {
    const result = await client.query<Hold>(
      'SELECT * FROM holds WHERE id = $1 FOR UPDATE',
      [id]
    );
    return result.rows[0] ?? null;
  },

  async findActiveByUser(userId: string): Promise<Hold[]> {
    const { rows } = await query<Hold>(`
      SELECT
        h.*,
        e.name AS event_name,
        e.event_date,
        e.location,
        e.venue_gate,
        e.price_inr,
        e.category
      FROM holds h
      JOIN events e ON e.id = h.event_id
      WHERE h.user_id = $1
        AND h.status = 'ACTIVE'
        AND h.expires_at > NOW()
      ORDER BY h.created_at DESC
    `, [userId]);
    return rows;
  },

  async findAllByUser(userId: string): Promise<Hold[]> {
    const { rows } = await query<Hold>(`
      SELECT
        h.*,
        e.name AS event_name,
        e.event_date,
        e.location,
        e.venue_gate,
        e.price_inr,
        e.category
      FROM holds h
      JOIN events e ON e.id = h.event_id
      WHERE h.user_id = $1
      ORDER BY h.created_at DESC
    `, [userId]);
    return rows;
  },

  async findActiveSeatsForEvent(
    client: PoolClient,
    eventId: string
  ): Promise<Array<{ user_id: string; quantity: number; seat_numbers: string[] | null }>> {
    const result = await client.query<{
      user_id: string;
      quantity: number;
      seat_numbers: string[] | null;
    }>(`
      SELECT user_id, quantity, seat_numbers
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);
    return result.rows;
  },

  async sumActiveQuantity(client: PoolClient, eventId: string): Promise<number> {
    const result = await client.query<{ total: string }>(`
      SELECT COALESCE(SUM(quantity), 0) AS total
      FROM holds
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at > NOW()
    `, [eventId]);
    return parseInt(result.rows[0].total, 10);
  },

  async expireOverdueForEvent(client: PoolClient, eventId: string): Promise<void> {
    await client.query(`
      UPDATE holds
      SET status = 'EXPIRED'
      WHERE event_id = $1
        AND status = 'ACTIVE'
        AND expires_at <= NOW()
    `, [eventId]);
  },

  async updateStatus(
    client: PoolClient,
    holdId: string,
    status: Hold['status']
  ): Promise<Hold | null> {
    const result = await client.query<Hold>(`
      UPDATE holds SET status = $1 WHERE id = $2 RETURNING *
    `, [status, holdId]);
    return result.rows[0] ?? null;
  },

  async expireAllOverdue(): Promise<number> {
    const { rowCount } = await query(`
      UPDATE holds
      SET status = 'EXPIRED'
      WHERE status = 'ACTIVE'
        AND expires_at <= NOW()
    `);
    return rowCount ?? 0;
  },
};
