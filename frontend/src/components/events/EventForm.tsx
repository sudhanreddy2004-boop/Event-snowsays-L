/**
 * EventForm.tsx — StagePass Show & Venue Creation Form.
 */

import { useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, MapPin, Users, FileText, Tag, DoorOpen } from 'lucide-react';
import ErrorMessage from '../common/ErrorMessage';

export interface EventFormData {
  name: string;
  description: string;
  location: string;
  event_date: string;
  capacity: number;
  category: 'CONCERT' | 'COMEDY' | 'THEATER' | 'WORKSHOP' | 'SUMMIT';
  venue_gate: string;
  price_inr: number;
}

interface EventFormProps {
  onSubmit: (data: EventFormData) => Promise<void>;
  initialValues?: Partial<EventFormData>;
  submitLabel?: string;
}

export default function EventForm({
  onSubmit,
  initialValues = {},
  submitLabel = 'Publish Live Show',
}: EventFormProps) {
  const [name, setName] = useState(initialValues.name ?? '');
  const [category, setCategory] = useState<EventFormData['category']>(initialValues.category ?? 'CONCERT');
  const [location, setLocation] = useState(initialValues.location ?? '');
  const [venueGate, setVenueGate] = useState(initialValues.venue_gate ?? 'Gate 1 — Main Foyer');
  const [priceInr, setPriceInr] = useState(initialValues.price_inr ?? 699);
  const [description, setDescription] = useState(initialValues.description ?? '');
  const [eventDate, setEventDate] = useState(initialValues.event_date ?? '');
  const [capacity, setCapacity] = useState(initialValues.capacity ?? 42);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (new Date(eventDate) <= new Date()) {
      setError('Show date must be in the future.');
      return;
    }
    if (capacity < 1) {
      setError('Capacity must be at least 1 seat.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        location: location.trim(),
        event_date: new Date(eventDate).toISOString(),
        capacity,
        category,
        venue_gate: venueGate.trim(),
        price_inr: priceInr,
      });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { error?: string } } };
        setError(axErr.response?.data?.error ?? 'Failed to publish show.');
      } else {
        setError('Failed to publish show.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorMessage message={error} />}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><Tag className="w-4 h-4 text-emerald-600" /> Show / Event Title *</span>
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Indie Unplugged Live 2026"
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as EventFormData['category'])}
            className="w-full border border-stone-200 rounded-xl px-3 py-3 text-sm bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="CONCERT">Concert</option>
            <option value="COMEDY">Comedy</option>
            <option value="SUMMIT">Tech Summit</option>
            <option value="WORKSHOP">Workshop</option>
            <option value="THEATER">Theater</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-600" /> Venue &amp; City *</span>
          </label>
          <input
            type="text"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Phoenix Arena, Hyderabad"
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><DoorOpen className="w-4 h-4 text-amber-600" /> Entry Gate</span>
          </label>
          <input
            type="text"
            value={venueGate}
            onChange={(e) => setVenueGate(e.target.value)}
            placeholder="Gate 1 — Main Foyer"
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><CalendarDays className="w-4 h-4 text-emerald-600" /> Show Date &amp; Time *</span>
          </label>
          <input
            type="datetime-local"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-emerald-600" /> Auditorium Seats *</span>
          </label>
          <input
            type="number"
            required
            min={1}
            max={300}
            value={capacity}
            onChange={(e) => setCapacity(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Standard Seat Base (₹) *</label>
          <input
            type="number"
            required
            min={0}
            value={priceInr}
            onChange={(e) => setPriceInr(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          <span className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-emerald-600" /> Show Description</span>
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe performers, schedule, and age rules..."
          className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
        />
      </div>

      <button type="submit" disabled={submitting} className="w-full btn-primary py-3.5 text-sm">
        {submitting ? 'Publishing Show…' : submitLabel}
      </button>
    </form>
  );
}
