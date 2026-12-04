/**
 * event.service.ts — StagePass live event & venue seat-map service.
 */

import { eventRepository } from '../repositories/event.repository';
import { availabilityService } from './availability.service';
import { ApiError } from '../utils/ApiError';
import { withTransaction } from '../config/database';
import { holdRepository } from '../repositories/hold.repository';
import { bookingRepository } from '../repositories/booking.repository';
import { generateSeatLayout, SeatTier } from '../utils/seatMap';

export type SeatStatus = 'AVAILABLE' | 'HELD' | 'MINE' | 'BOOKED';

export interface SeatMapItem {
  label: string;
  row: number;
  rowLabel: string;
  seatIndex: number;
  tier: SeatTier;
  price_inr: number;
  status: SeatStatus;
}

export const eventService = {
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
  }) {
    return eventRepository.create(data);
  },

  async listAll() {
    const events = await eventRepository.findAll();

    const eventsWithAvailability = await Promise.all(
      events.map(async (event) => {
        const availability = await availabilityService.calculateReadOnly(
          event.id,
          event.capacity
        );
        return { ...event, ...availability };
      })
    );

    return eventsWithAvailability;
  },

  async getById(id: string) {
    const event = await eventRepository.findById(id);
    if (!event) {
      throw ApiError.notFound('Event not found.');
    }

    const availability = await availabilityService.calculateReadOnly(
      event.id,
      event.capacity
    );

    return { ...event, ...availability };
  },

  async getAvailability(eventId: string) {
    return withTransaction(async (client) => {
      const event = await eventRepository.lockForUpdate(client, eventId);
      if (!event) throw ApiError.notFound('Event not found.');
      await holdRepository.expireOverdueForEvent(client, eventId);
      return availabilityService.calculate(client, event.id, event.capacity);
    });
  },

  async getSeatMap(eventId: string, currentUserId?: string) {
    return withTransaction(async (client) => {
      const event = await eventRepository.lockForUpdate(client, eventId);
      if (!event) throw ApiError.notFound('Event not found.');

      await holdRepository.expireOverdueForEvent(client, eventId);

      const availability = await availabilityService.calculate(client, event.id, event.capacity);
      const activeHolds = await holdRepository.findActiveSeatsForEvent(client, eventId);
      const confirmedBookings = await bookingRepository.findConfirmedSeatsForEvent(client, eventId);

      const bookedSet = new Set<string>();
      const heldSet = new Set<string>();
      const myHeldSet = new Set<string>();

      let unassignedBooked = 0;
      for (const b of confirmedBookings) {
        if (b.seat_numbers && b.seat_numbers.length > 0) {
          for (const s of b.seat_numbers) bookedSet.add(s);
        } else {
          unassignedBooked += b.quantity;
        }
      }

      let unassignedHeld = 0;
      for (const h of activeHolds) {
        if (h.seat_numbers && h.seat_numbers.length > 0) {
          for (const s of h.seat_numbers) {
            if (currentUserId && h.user_id === currentUserId) {
              myHeldSet.add(s);
            } else {
              heldSet.add(s);
            }
          }
        } else {
          unassignedHeld += h.quantity;
        }
      }

      const layout = generateSeatLayout(event.capacity, event.price_inr);
      const seats: SeatMapItem[] = layout.map((seat) => {
        let status: SeatStatus = 'AVAILABLE';
        if (bookedSet.has(seat.label)) {
          status = 'BOOKED';
        } else if (myHeldSet.has(seat.label)) {
          status = 'MINE';
        } else if (heldSet.has(seat.label)) {
          status = 'HELD';
        }
        return {
          label: seat.label,
          row: seat.row,
          rowLabel: seat.rowLabel,
          seatIndex: seat.seatIndex,
          tier: seat.tier,
          price_inr: seat.price_inr,
          status,
        };
      });

      for (const seat of seats) {
        if (seat.status !== 'AVAILABLE') continue;
        if (unassignedBooked > 0) {
          seat.status = 'BOOKED';
          unassignedBooked--;
        } else if (unassignedHeld > 0) {
          seat.status = 'HELD';
          unassignedHeld--;
        }
      }

      return {
        event_id: event.id,
        category: event.category,
        price_inr: event.price_inr,
        ...availability,
        booked_seats: Array.from(bookedSet),
        held_seats: Array.from(heldSet),
        my_held_seats: Array.from(myHeldSet),
        seats,
      };
    });
  },

  async getOrganizerEvents(organizerId: string) {
    const events = await eventRepository.findByOrganizer(organizerId);

    const eventsWithStats = await Promise.all(
      events.map(async (event) => {
        const availability = await availabilityService.calculateReadOnly(
          event.id,
          event.capacity
        );
        return { ...event, ...availability };
      })
    );

    return eventsWithStats;
  },
};
