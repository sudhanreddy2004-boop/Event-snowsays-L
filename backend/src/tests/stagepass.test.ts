/**
 * stagepass.test.ts — Tests for StagePass tiered auditorium seat pricing,
 * server-side promo code validation, and seat-level race prevention.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcrypt';
import app from '../app';
import { pool } from '../config/database';
import { signToken } from '../utils/jwt';

async function createUser(role = 'USER'): Promise<{ id: string; token: string }> {
  const id = uuid();
  const hash = await bcrypt.hash('Password123!', 12);
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES ($1, $2, $3, $4, $5)`,
    [id, 'StagePass Test User', `test.stagepass.${id}@example.com`, hash, role]
  );
  return { id, token: signToken({ userId: id, role }) };
}

describe('StagePass Auditorium Tiers, Promo Codes & Seat Locking', () => {
  let organizerToken: string;
  let mayaToken: string;
  let rohanToken: string;
  let showId: string;

  beforeAll(async () => {
    const org = await createUser('ORGANIZER');
    const maya = await createUser('USER');
    const rohan = await createUser('USER');
    organizerToken = org.token;
    mayaToken = maya.token;
    rohanToken = rohan.token;

    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        name: 'StagePass Test Show',
        location: 'Auditorium 1',
        venue_gate: 'Gate VIP',
        category: 'CONCERT',
        price_inr: 1000,
        event_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        capacity: 36,
      });
    showId = res.body.data.id;
  });

  afterAll(async () => {
    await pool.query(`DELETE FROM idempotency_keys WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.stagepass.%')`);
    await pool.query(`DELETE FROM bookings WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.stagepass.%')`);
    await pool.query(`DELETE FROM holds WHERE user_id IN (SELECT id FROM users WHERE email LIKE 'test.stagepass.%')`);
    await pool.query(`DELETE FROM events WHERE name = 'StagePass Test Show'`);
    await pool.query(`DELETE FROM users WHERE email LIKE 'test.stagepass.%'`);
  });

  it('returns tiered auditorium seat pricing (VIP 1.5x, PRIME 1.2x, STANDARD 1.0x)', async () => {
    const res = await request(app).get(`/api/events/${showId}/seats`);
    expect(res.status).toBe(200);
    const seats = res.body.data.seats as Array<{ label: string; tier: string; price_inr: number }>;
    expect(seats).toHaveLength(36);

    const a1 = seats.find((s) => s.label === 'A1');
    const c1 = seats.find((s) => s.label === 'C1');
    const f1 = seats.find((s) => s.label === 'F1');
    expect(a1).toMatchObject({ tier: 'VIP', price_inr: 1500 });
    expect(c1).toMatchObject({ tier: 'PRIME', price_inr: 1200 });
    expect(f1).toMatchObject({ tier: 'STANDARD', price_inr: 1000 });
  });

  it('validates promo codes server-side and preserves discount into confirmed booking', async () => {
    const previewRes = await request(app)
      .post('/api/holds/promo-preview')
      .set('Authorization', `Bearer ${mayaToken}`)
      .send({
        event_id: showId,
        seat_numbers: ['A1', 'C1'], // 1500 + 1200 = 2700
        promo_code: 'WELCOME20', // 20% = 540, capped at 500 -> final 2200
      });

    expect(previewRes.status).toBe(200);
    expect(previewRes.body.data).toMatchObject({
      subtotal_inr: 2700,
      promo_code: 'WELCOME20',
      discount_inr: 500,
      final_amount_inr: 2200,
    });

    const holdRes = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${mayaToken}`)
      .send({
        event_id: showId,
        quantity: 2,
        seat_numbers: ['A1', 'C1'],
        promo_code: 'WELCOME20',
      });
    expect(holdRes.status).toBe(201);
    expect(holdRes.body.data.hold.promo_code).toBe('WELCOME20');
    expect(holdRes.body.data.hold.discount_inr).toBe(500);
    expect(holdRes.body.data.hold.final_amount_inr).toBe(2200);

    const confirmRes = await request(app)
      .post(`/api/holds/${holdRes.body.data.hold.id}/confirm`)
      .set('Authorization', `Bearer ${mayaToken}`)
      .send({ idempotency_key: uuid() });
    expect(confirmRes.status).toBe(201);
    expect(confirmRes.body.data.seat_numbers).toEqual(['A1', 'C1']);
    expect(confirmRes.body.data.promo_code).toBe('WELCOME20');
    expect(confirmRes.body.data.final_amount_inr).toBe(2200);
  });

  it('rejects invalid promo codes with 400', async () => {
    const res = await request(app)
      .post('/api/holds')
      .set('Authorization', `Bearer ${rohanToken}`)
      .send({
        event_id: showId,
        quantity: 1,
        seat_numbers: ['F2'],
        promo_code: 'FAKE99',
      });
    expect(res.status).toBe(400);
  });

  it('blocks concurrent race on the exact same auditorium seat', async () => {
    const [r1, r2] = await Promise.all([
      request(app)
        .post('/api/holds')
        .set('Authorization', `Bearer ${mayaToken}`)
        .send({ event_id: showId, quantity: 1, seat_numbers: ['B6'] }),
      request(app)
        .post('/api/holds')
        .set('Authorization', `Bearer ${rohanToken}`)
        .send({ event_id: showId, quantity: 1, seat_numbers: ['B6'] }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
  });
});
