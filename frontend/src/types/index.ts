export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ORGANIZER';
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  organizer_id: string;
  name: string;
  description: string | null;
  location: string;
  event_date: string;
  capacity: number;
  category?: 'CONCERT' | 'COMEDY' | 'THEATER' | 'WORKSHOP' | 'SUMMIT' | 'BUS' | string;
  venue_gate?: string | null;
  price_inr?: number;
  created_at: string;
  updated_at: string;
  available: number;
  active_holds: number;
  confirmed_bookings: number;
}

export type SeatStatus = 'AVAILABLE' | 'HELD' | 'MINE' | 'BOOKED';
export type SeatTier = 'VIP' | 'PRIME' | 'STANDARD';

export interface SeatMapItem {
  label: string;
  row: number;
  rowLabel: string;
  seatIndex: number;
  tier: SeatTier;
  price_inr: number;
  status: SeatStatus;
}

export interface SeatMapData {
  event_id: string;
  category: string;
  price_inr: number;
  capacity: number;
  active_holds: number;
  confirmed_bookings: number;
  available: number;
  booked_seats: string[];
  held_seats: string[];
  my_held_seats: string[];
  seats: SeatMapItem[];
}

export interface PromoPreview {
  subtotal_inr: number;
  promo_code: string | null;
  discount_inr: number;
  final_amount_inr: number;
  description: string | null;
}

export interface Hold {
  id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  seat_numbers?: string[] | null;
  promo_code?: string | null;
  discount_inr?: number;
  final_amount_inr?: number | null;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: string;
  created_at: string;
  updated_at: string;
  event_name?: string;
  event_date?: string;
  location?: string;
  venue_gate?: string | null;
  price_inr?: number;
  category?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  event_id: string;
  hold_id: string;
  quantity: number;
  seat_numbers?: string[] | null;
  promo_code?: string | null;
  discount_inr?: number;
  final_amount_inr?: number | null;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
  event_name?: string;
  event_date?: string;
  location?: string;
  venue_gate?: string | null;
  price_inr?: number;
  category?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface AvailabilityData {
  capacity: number;
  active_holds: number;
  confirmed_bookings: number;
  available: number;
}
