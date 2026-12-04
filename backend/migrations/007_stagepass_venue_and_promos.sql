-- Migration 007: Add StagePass venue gate and promo code pricing columns

ALTER TABLE events
  ALTER COLUMN category SET DEFAULT 'CONCERT',
  ADD COLUMN IF NOT EXISTS venue_gate VARCHAR(80) DEFAULT 'Gate 1 - Main Foyer';

ALTER TABLE holds
  ADD COLUMN IF NOT EXISTS promo_code       VARCHAR(40),
  ADD COLUMN IF NOT EXISTS discount_inr     INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS final_amount_inr INTEGER;

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS promo_code       VARCHAR(40),
  ADD COLUMN IF NOT EXISTS discount_inr     INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS final_amount_inr INTEGER;
