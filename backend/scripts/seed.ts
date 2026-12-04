/**
 * seed.ts — Seeds the StagePass database with live concerts, comedy tours,
 * workshops, and tech summits, plus realistic pre-booked auditorium seats.
 */

import bcrypt from 'bcrypt';
import { pool } from '../src/config/database';

const SALT_ROUNDS = 12;

async function seed(): Promise<void> {
  console.log('[SEED] Starting StagePass database seed...');

  const passwordHash = await bcrypt.hash('Password123!', SALT_ROUNDS);

  // ── Accounts ─────────────────────────────────────────────────────────────
  await pool.query(`
    INSERT INTO users (id, name, email, password_hash, role) VALUES
      ('00000000-0000-0000-0000-000000000011', 'StagePass Curator', 'curator@stagepass.dev', $1, 'ORGANIZER'),
      ('00000000-0000-0000-0000-000000000012', 'Maya Nair',         'maya@stagepass.dev',    $1, 'USER'),
      ('00000000-0000-0000-0000-000000000013', 'Rohan Verma',       'rohan@stagepass.dev',   $1, 'USER')
    ON CONFLICT (email) DO NOTHING
  `, [passwordHash]);
  console.log('[SEED] ✓ StagePass accounts seeded.');

  // ── Live Shows, Concerts & Summits ───────────────────────────────────────
  await pool.query(`
    INSERT INTO events (
      id, organizer_id, name, description, location, event_date, capacity,
      category, venue_gate, price_inr
    ) VALUES
      (
        '40000000-0000-0000-0000-000000000001',
        '00000000-0000-0000-0000-000000000011',
        'Symphony Under the Stars: Acoustic Arena Tour',
        'A 36-piece live orchestra and acoustic ensemble performing cinema classics and indie anthems under open-air stage lighting.',
        'Jawaharlal Nehru Amphitheatre, New Delhi',
        NOW() + INTERVAL '6 days',
        42,
        'CONCERT',
        'Gate A — Red Carpet Lounge',
        999
      ),
      (
        '40000000-0000-0000-0000-000000000002',
        '00000000-0000-0000-0000-000000000011',
        'Anubhav & Friends: Late Night Stand-Up Special',
        'Two hours of unfiltered observational comedy recorded live. Strictly 18+ with reserved tiered auditorium seating.',
        'Shanmukhananda Auditorium, Mumbai',
        NOW() + INTERVAL '4 days',
        36,
        'COMEDY',
        'Gate 2 — Balcony & Dress Circle',
        799
      ),
      (
        '40000000-0000-0000-0000-000000000003',
        '00000000-0000-0000-0000-000000000011',
        'Systems & AI Architecture Summit 2026',
        'Keynotes from distributed-systems engineers covering PostgreSQL internals, LLM inference, and high-throughput APIs.',
        'NIMHANS Convention Centre, Bangalore',
        NOW() + INTERVAL '11 days',
        48,
        'SUMMIT',
        'Gate 1 — Main Plenary Hall',
        1299
      ),
      (
        '40000000-0000-0000-0000-000000000004',
        '00000000-0000-0000-0000-000000000011',
        'Midnight Synthwave & Indie Live Session',
        'Immersive spatial audio and visual laser showcase featuring three headline electronic acts.',
        'Hitex Exhibition Arena, Hyderabad',
        NOW() + INTERVAL '8 days',
        36,
        'CONCERT',
        'Gate C — Acoustic Floor',
        850
      ),
      (
        '40000000-0000-0000-0000-000000000005',
        '00000000-0000-0000-0000-000000000011',
        'PostgreSQL Concurrency Masterclass (Hands-On)',
        'Deep-dive lab building zero-overselling booking engines with row-level locks, idempotency keys, and integration tests.',
        'IIT Madras Research Park, Chennai',
        NOW() + INTERVAL '15 days',
        30,
        'WORKSHOP',
        'Lab Wing B — Studio 4',
        499
      ),
      (
        '40000000-0000-0000-0000-000000000006',
        '00000000-0000-0000-0000-000000000011',
        'Candlelight Classical & Jazz Quartet',
        'An intimate chamber performance illuminated by 2,000 flameless candles in a heritage theatre.',
        'Kala Mandir Theatre, Kolkata',
        NOW() + INTERVAL '9 days',
        30,
        'THEATER',
        'Heritage Lobby — East Entrance',
        699
      )
    ON CONFLICT (id) DO UPDATE SET
      name        = EXCLUDED.name,
      description = EXCLUDED.description,
      location    = EXCLUDED.location,
      capacity    = EXCLUDED.capacity,
      category    = EXCLUDED.category,
      venue_gate  = EXCLUDED.venue_gate,
      price_inr   = EXCLUDED.price_inr
  `);
  console.log('[SEED] ✓ Live shows & events seeded.');

  // ── Pre-booked auditorium seats so venue maps feel alive ─────────────────
  const sampleBookings = [
    {
      holdId: '50000000-0000-0000-0000-000000000001',
      bookingId: '60000000-0000-0000-0000-000000000001',
      eventId: '40000000-0000-0000-0000-000000000001',
      seats: ['A3', 'A4', 'B2', 'B5'],
      amount: 5996,
    },
    {
      holdId: '50000000-0000-0000-0000-000000000002',
      bookingId: '60000000-0000-0000-0000-000000000002',
      eventId: '40000000-0000-0000-0000-000000000002',
      seats: ['A1', 'A2', 'C3', 'C4'],
      amount: 4315,
    },
    {
      holdId: '50000000-0000-0000-0000-000000000003',
      bookingId: '60000000-0000-0000-0000-000000000003',
      eventId: '40000000-0000-0000-0000-000000000003',
      seats: ['B3', 'B4', 'D1', 'D2'],
      amount: 7016,
    },
  ];

  for (const b of sampleBookings) {
    await pool.query(
      `INSERT INTO holds (id, user_id, event_id, quantity, seat_numbers, final_amount_inr, status, expires_at)
       VALUES ($1, '00000000-0000-0000-0000-000000000013', $2, $3, $4, $5, 'CONFIRMED', NOW() + INTERVAL '1 day')
       ON CONFLICT (id) DO NOTHING`,
      [b.holdId, b.eventId, b.seats.length, b.seats, b.amount]
    );
    await pool.query(
      `INSERT INTO bookings (id, user_id, event_id, hold_id, quantity, seat_numbers, final_amount_inr, status)
       VALUES ($1, '00000000-0000-0000-0000-000000000013', $2, $3, $4, $5, $6, 'CONFIRMED')
       ON CONFLICT (id) DO NOTHING`,
      [b.bookingId, b.eventId, b.holdId, b.seats.length, b.seats, b.amount]
    );
  }
  console.log('[SEED] ✓ Sample venue reservations seeded.');

  console.log('[SEED] ─────────────────────────────────────────');
  console.log('[SEED] StagePass Seed complete! Accounts:');
  console.log('[SEED]   Organizer: curator@stagepass.dev / Password123!');
  console.log('[SEED]   Attendee:  maya@stagepass.dev    / Password123!');
  console.log('[SEED]   Attendee:  rohan@stagepass.dev   / Password123!');
  console.log('[SEED] ─────────────────────────────────────────');

  await pool.end();
}

seed().catch((err) => {
  console.error('[SEED] Error:', err);
  process.exit(1);
});
