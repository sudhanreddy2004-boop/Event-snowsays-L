/**
 * CreateEvent.tsx — Curator page to publish a new live show or summit.
 */

import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EventForm from '../components/events/EventForm';
import type { EventFormData } from '../components/events/EventForm';
import { eventService } from '../services/eventService';

export default function CreateEvent() {
  const navigate = useNavigate();

  const handleSubmit = async (data: EventFormData) => {
    await eventService.create(data);
    navigate('/organizer');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-slate-500 hover:text-emerald-700 text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
        <h1 className="text-3xl font-display font-bold text-slate-900">Publish New Show</h1>
        <p className="mt-2 text-slate-500 text-sm">
          Tiered VIP (1.5×), Prime (1.2×), and Standard (1.0×) auditorium seats are generated automatically.
        </p>

        <div className="mt-8">
          <EventForm onSubmit={handleSubmit} submitLabel="Publish Live Show" />
        </div>
      </div>
    </div>
  );
}
