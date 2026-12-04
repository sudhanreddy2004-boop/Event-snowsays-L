/**
 * promoCodes.ts — Server-side promo code validation and discount calculator.
 * Never trust client-submitted prices or discount amounts.
 */

import { ApiError } from './ApiError';

export interface PromoRule {
  code: string;
  description: string;
  type: 'PERCENT' | 'FLAT';
  value: number;
  maxDiscount?: number;
  minOrderInr?: number;
  minSeats?: number;
}

export const PROMO_CODES: Record<string, PromoRule> = {
  WELCOME20: {
    code: 'WELCOME20',
    description: '20% off up to ₹500 on any show',
    type: 'PERCENT',
    value: 20,
    maxDiscount: 500,
  },
  STAGE100: {
    code: 'STAGE100',
    description: 'Flat ₹100 off on orders ₹500 or more',
    type: 'FLAT',
    value: 100,
    minOrderInr: 500,
  },
  VIP15: {
    code: 'VIP15',
    description: '15% off when booking 2 or more seats',
    type: 'PERCENT',
    value: 15,
    minSeats: 2,
    maxDiscount: 750,
  },
};

export function calculatePromoDiscount(
  rawCode: string | undefined,
  subtotalInr: number,
  seatCount: number
): {
  promoCode: string | null;
  discountInr: number;
  finalAmountInr: number;
  description: string | null;
} {
  if (!rawCode || !rawCode.trim()) {
    return {
      promoCode: null,
      discountInr: 0,
      finalAmountInr: subtotalInr,
      description: null,
    };
  }

  const code = rawCode.trim().toUpperCase();
  const rule = PROMO_CODES[code];
  if (!rule) {
    throw ApiError.badRequest(`Invalid promo code "${code}". Try WELCOME20, STAGE100, or VIP15.`);
  }

  if (rule.minOrderInr && subtotalInr < rule.minOrderInr) {
    throw ApiError.badRequest(
      `Promo "${code}" requires a minimum order of ₹${rule.minOrderInr}.`
    );
  }

  if (rule.minSeats && seatCount < rule.minSeats) {
    throw ApiError.badRequest(
      `Promo "${code}" requires at least ${rule.minSeats} seats.`
    );
  }

  let discountInr = 0;
  if (rule.type === 'PERCENT') {
    discountInr = Math.round((subtotalInr * rule.value) / 100);
    if (rule.maxDiscount) {
      discountInr = Math.min(discountInr, rule.maxDiscount);
    }
  } else {
    discountInr = rule.value;
  }

  discountInr = Math.min(discountInr, subtotalInr);
  return {
    promoCode: code,
    discountInr,
    finalAmountInr: subtotalInr - discountInr,
    description: rule.description,
  };
}
