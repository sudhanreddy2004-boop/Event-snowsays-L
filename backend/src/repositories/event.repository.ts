/**
 * event.repository.ts — Database operations for StagePass events / live shows.
 */

import { PoolClient } from 'pg';
import { query } from '../config/database';

export interface Event {
  id: string;
  organizer_id: string;
  name: string;
  description: string | null;
  location: string;
  event_date: Date;
  capacity: number;
  category: string;
  venue_gate: string | null;
  price_inr: number;
  created_at: Date;
  updated_at: Date;
}

export const eventRepository = {
  async create(data: {
    organizerId: string;
    name: string;
    description?: string;
    location: string;
    eventDate: string;
    capacity: number;
    category?: string;
    venueGate?: string;
    priceInr?: number;
  }): Promise<Event> {
    const { rows } = await query<Event>(`
      INSERT INTO events (
        organizer_id, name, description, location, event_date, capacity,
        category, venue_gate, price_inr
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `, [
      data.organizerId,
      data.name,
      data.description ?? null,
      data.location,
      data.eventDate,
      data.capacity,
      data.category ?? 'CONCERT',
      data.venueGate ?? 'Gate 1 - Main Foyer',
      data.priceInr ?? 599,
    ]);
    return rows[0];
  },

  async findAll(): Promise<Event[]> {
    const { rows } = await query<Event>(`
      SELECT * FROM events ORDER BY event_date ASC
    `);
    return rows;
  },

  async findById(id: string): Promise<Event | null> {
    const { rows } = await query<Event>(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );
    return rows[0] ?? null;
  },

  async findByOrganizer(organizerId: string): Promise<Event[]> {
    const { rows } = await query<Event>(
      'SELECT * FROM events WHERE organizer_id = $1 ORDER BY event_date ASC',
      [organizerId]
    );
    return rows;
  },

  async lockForUpdate(client: PoolClient, eventId: string): Promise<Event | null> {
    const result = await client.query<Event>(
      'SELECT * FROM events WHERE id = $1 FOR UPDATE',
      [eventId]
    );
    return result.rows[0] ?? null;
  },
};
