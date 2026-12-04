/**
 * wishlist.ts — Lightweight browser preference storage for saved/bookmarked shows.
 * All bookings, holds, and availability remain strictly in PostgreSQL.
 */

const STORAGE_KEY = 'stagepass_wishlist_ids';

export function getSavedShowIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleSavedShowId(id: string): string[] {
  const current = new Set(getSavedShowIds());
  if (current.has(id)) {
    current.delete(id);
  } else {
    current.add(id);
  }
  const updated = Array.from(current);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
