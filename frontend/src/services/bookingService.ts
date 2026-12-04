import api from './api';
import type { ApiResponse, Hold, Booking, PromoPreview } from '../types';

export const bookingService = {
  async previewPromo(
    eventId: string,
    seatNumbers: string[],
    promoCode: string
  ): Promise<PromoPreview> {
    const res = await api.post<ApiResponse<PromoPreview>>('/api/holds/promo-preview', {
      event_id: eventId,
      seat_numbers: seatNumbers,
      promo_code: promoCode,
    });
    return res.data.data;
  },

  async createHold(
    eventId: string,
    quantity: number,
    seatNumbers?: string[],
    promoCode?: string
  ): Promise<{ hold: Hold }> {
    const res = await api.post<ApiResponse<{ hold: Hold }>>('/api/holds', {
      event_id: eventId,
      quantity,
      ...(seatNumbers && seatNumbers.length > 0 ? { seat_numbers: seatNumbers } : {}),
      ...(promoCode && promoCode.trim() ? { promo_code: promoCode.trim() } : {}),
    });
    return res.data.data;
  },

  async getMyHolds(): Promise<Hold[]> {
    const res = await api.get<ApiResponse<Hold[]>>('/api/holds/my');
    return res.data.data;
  },

  async cancelHold(holdId: string): Promise<Hold> {
    const res = await api.post<ApiResponse<Hold>>(`/api/holds/${holdId}/cancel`);
    return res.data.data;
  },

  async confirmBooking(holdId: string, idempotencyKey: string): Promise<Booking> {
    const res = await api.post<ApiResponse<Booking>>(`/api/holds/${holdId}/confirm`, {
      idempotency_key: idempotencyKey,
    });
    return res.data.data;
  },

  async getMyBookings(): Promise<Booking[]> {
    const res = await api.get<ApiResponse<Booking[]>>('/api/bookings/my');
    return res.data.data;
  },

  async cancelBooking(bookingId: string): Promise<Booking> {
    const res = await api.post<ApiResponse<Booking>>(`/api/bookings/${bookingId}/cancel`);
    return res.data.data;
  },
};
