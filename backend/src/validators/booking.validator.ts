/**
 * booking.validator.ts — Zod schemas for hold, promo preview, and booking requests.
 */

import { z } from 'zod';

export const createHoldSchema = z
  .object({
    event_id: z.string().uuid('event_id must be a valid UUID.'),
    quantity: z
      .number()
      .int('Quantity must be a whole number.')
      .min(1, 'You must hold at least 1 seat.'),
    seat_numbers: z
      .array(z.string().trim().min(1).max(10))
      .min(1, 'Select at least 1 seat.')
      .optional(),
    promo_code: z.string().trim().max(40).optional(),
  })
  .refine(
    (data) => {
      if (!data.seat_numbers) return true;
      return data.seat_numbers.length === data.quantity;
    },
    {
      message: 'seat_numbers length must match quantity.',
      path: ['seat_numbers'],
    }
  )
  .refine(
    (data) => {
      if (!data.seat_numbers) return true;
      const normalized = data.seat_numbers.map((s) => s.toUpperCase());
      return new Set(normalized).size === normalized.length;
    },
    {
      message: 'Duplicate seat numbers are not allowed.',
      path: ['seat_numbers'],
    }
  );

export const promoPreviewSchema = z.object({
  event_id: z.string().uuid('event_id must be a valid UUID.'),
  seat_numbers: z.array(z.string().trim().min(1).max(10)).min(1),
  promo_code: z.string().trim().min(1).max(40),
});

export const confirmBookingSchema = z.object({
  idempotency_key: z
    .string()
    .uuid('idempotency_key must be a valid UUID.')
    .min(1, 'idempotency_key is required.'),
});

export type CreateHoldInput = z.infer<typeof createHoldSchema>;
export type PromoPreviewInput = z.infer<typeof promoPreviewSchema>;
export type ConfirmBookingInput = z.infer<typeof confirmBookingSchema>;
