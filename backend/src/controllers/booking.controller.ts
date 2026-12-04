/**
 * booking.controller.ts — HTTP handlers for hold, promo preview, and booking routes.
 */

import { Request, Response, NextFunction } from 'express';
import { holdService } from '../services/hold.service';
import { bookingService } from '../services/booking.service';
import {
  CreateHoldInput,
  PromoPreviewInput,
  ConfirmBookingInput,
} from '../validators/booking.validator';

export const bookingController = {
  async previewPromo(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { event_id, seat_numbers, promo_code } = req.body as PromoPreviewInput;
      const preview = await holdService.previewPromo({
        eventId: event_id,
        seatNumbers: seat_numbers,
        promoCode: promo_code,
      });
      res.json({ success: true, data: preview });
    } catch (err) {
      next(err);
    }
  },

  async createHold(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { event_id, quantity, seat_numbers, promo_code } = req.body as CreateHoldInput;
      const result = await holdService.createHold({
        userId: req.user!.userId,
        eventId: event_id,
        quantity,
        seatNumbers: seat_numbers,
        promoCode: promo_code,
      });
      res.status(201).json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  },

  async getMyHolds(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const holds = await holdService.getUserHolds(req.user!.userId);
      res.json({ success: true, data: holds });
    } catch (err) {
      next(err);
    }
  },

  async cancelHold(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const hold = await holdService.cancelHold(req.params.id, req.user!.userId);
      res.json({ success: true, data: hold });
    } catch (err) {
      next(err);
    }
  },

  async confirmBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { idempotency_key } = req.body as ConfirmBookingInput;
      const result = await bookingService.confirmBooking({
        holdId: req.params.id,
        userId: req.user!.userId,
        idempotencyKey: idempotency_key,
        requestBody: { hold_id: req.params.id, idempotency_key },
      });

      const statusCode = result.idempotent ? 200 : 201;
      res.status(statusCode).json({ success: true, data: result.booking });
    } catch (err) {
      next(err);
    }
  },

  async getMyBookings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bookings = await bookingService.getUserBookings(req.user!.userId);
      res.json({ success: true, data: bookings });
    } catch (err) {
      next(err);
    }
  },

  async cancelBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const booking = await bookingService.cancelBooking(req.params.id, req.user!.userId);
      res.json({ success: true, data: booking });
    } catch (err) {
      next(err);
    }
  },
};
