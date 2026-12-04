/**
 * hold.service.ts — StagePass seat holding with auditorium tier pricing,
 * server-side promo code validation, and PostgreSQL row-level locking (G1 + G2).
 */

import { withTransaction } from '../config/database';
import { eventRepository } from '../repositories/event.repository';
import { holdRepository } from '../repositories/hold.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { availabilityService } from './availability.service';
import { ApiError } from '../utils/ApiError';
import { generateSeatLayout } from '../utils/seatMap';
import { calculatePromoDiscount } from '../utils/promoCodes';

export const holdService = {
  async previewPromo(data: {
    eventId: string;
    seatNumbers: string[];
    promoCode: string;
  }) {
    const event = await eventRepository.findById(data.eventId);
    if (!event) throw ApiError.notFound('Show not found.');

    const layout = generateSeatLayout(event.capacity, event.price_inr);
    const priceByLabel = new Map(layout.map((s) => [s.label, s.price_inr]));

    let subtotal = 0;
    for (const raw of data.seatNumbers) {
      const label = raw.trim().toUpperCase();
      const seatPrice = priceByLabel.get(label);
      if (seatPrice === undefined) {
        throw ApiError.badRequest(`Invalid seat label: ${label}`);
      }
      subtotal += seatPrice;
    }

    const promo = calculatePromoDiscount(data.promoCode, subtotal, data.seatNumbers.length);
    return {
      subtotal_inr: subtotal,
      promo_code: promo.promoCode,
      discount_inr: promo.discountInr,
      final_amount_inr: promo.finalAmountInr,
      description: promo.description,
    };
  },

  async createHold(data: {
    userId: string;
    eventId: string;
    quantity: number;
    seatNumbers?: string[];
    promoCode?: string;
  }) {
    return withTransaction(async (client) => {
      const event = await eventRepository.lockForUpdate(client, data.eventId);
      if (!event) {
        throw ApiError.notFound('Event not found.');
      }

      await holdRepository.expireOverdueForEvent(client, data.eventId);

      const availability = await availabilityService.calculate(
        client,
        data.eventId,
        event.capacity
      );

      if (availability.available < data.quantity) {
        throw ApiError.conflict(
          `Not enough seats available. Requested: ${data.quantity}, Available: ${availability.available}.`
        );
      }

      const layout = generateSeatLayout(event.capacity, event.price_inr);
      const seatMapByLabel = new Map(layout.map((s) => [s.label, s]));

      const activeHolds = await holdRepository.findActiveSeatsForEvent(client, data.eventId);
      const confirmedBookings = await bookingRepository.findConfirmedSeatsForEvent(client, data.eventId);

      const takenSeats = new Set<string>();
      for (const h of activeHolds) {
        for (const s of h.seat_numbers ?? []) takenSeats.add(s);
      }
      for (const b of confirmedBookings) {
        for (const s of b.seat_numbers ?? []) takenSeats.add(s);
      }

      let assignedSeats: string[] | null = null;
      let subtotalInr = event.price_inr * data.quantity;

      if (data.seatNumbers && data.seatNumbers.length > 0) {
        const normalized = data.seatNumbers.map((s) => s.trim().toUpperCase());

        const invalidSeats = normalized.filter((s) => !seatMapByLabel.has(s));
        if (invalidSeats.length > 0) {
          throw ApiError.badRequest(
            `Invalid seat label(s): ${invalidSeats.join(', ')}.`
          );
        }

        const conflicts = normalized.filter((s) => takenSeats.has(s));
        if (conflicts.length > 0) {
          throw ApiError.conflict(
            `Seat(s) ${conflicts.join(', ')} are already held or booked. Please choose other seats.`
          );
        }

        assignedSeats = normalized;
        subtotalInr = normalized.reduce(
          (sum, label) => sum + (seatMapByLabel.get(label)?.price_inr ?? event.price_inr),
          0
        );
      } else {
        const freeSeats = layout.filter((s) => !takenSeats.has(s.label));
        if (freeSeats.length >= data.quantity) {
          const picked = freeSeats.slice(0, data.quantity);
          assignedSeats = picked.map((s) => s.label);
          subtotalInr = picked.reduce((sum, s) => sum + s.price_inr, 0);
        }
      }

      const promo = calculatePromoDiscount(data.promoCode, subtotalInr, data.quantity);

      const hold = await holdRepository.create(client, {
        userId: data.userId,
        eventId: data.eventId,
        quantity: data.quantity,
        seatNumbers: assignedSeats,
        promoCode: promo.promoCode,
        discountInr: promo.discountInr,
        finalAmountInr: promo.finalAmountInr,
      });

      const updatedAvailability = await availabilityService.calculate(
        client,
        data.eventId,
        event.capacity
      );

      return { hold, availability: updatedAvailability };
    });
  },

  async getUserHolds(userId: string) {
    return holdRepository.findAllByUser(userId);
  },

  async cancelHold(holdId: string, userId: string) {
    return withTransaction(async (client) => {
      const hold = await holdRepository.findByIdForUpdate(client, holdId);

      if (!hold) {
        throw ApiError.notFound('Hold not found.');
      }

      if (hold.user_id !== userId) {
        throw ApiError.forbidden('You do not have permission to cancel this hold.');
      }

      if (hold.status !== 'ACTIVE') {
        throw ApiError.conflict(`Cannot cancel a hold with status: ${hold.status}.`);
      }

      const event = await eventRepository.lockForUpdate(client, hold.event_id);
      if (!event) throw ApiError.notFound('Event not found.');

      if (new Date(hold.expires_at) <= new Date()) {
        await holdRepository.updateStatus(client, holdId, 'EXPIRED');
        throw ApiError.conflict('Your hold has expired.');
      }

      return holdRepository.updateStatus(client, holdId, 'CANCELLED');
    });
  },
};
