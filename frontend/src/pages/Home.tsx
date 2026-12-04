/**
 * Home.tsx — StagePass Split Editorial Landing Page.
 * Completely distinct layout from BusBook:
 *   - 2-column split Obsidian hero with live Interactive Featured Show card
 *   - Category pill explorer (Concerts, Comedy, Tech Summits, Workshops, Theater)
 *   - Promo code banner (WELCOME20 / STAGE100 / VIP15)
 *   - Bento-style engineering grid + dark editorial CTA
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, Shield, Clock, RefreshCw, Lock,
  Music, Mic, Cpu, BookOpen, Drama, Tag, Calendar, MapPin, CheckCircle2,
} from 'lucide-react';
import EventCard from '../components/events/EventCard';
import { eventService } from '../services/eventService';
import type { Event } from '../types';

const CATEGORIES = [
  { key: 'CONCERT', label: 'Live Concerts', icon: <Music className="w-4 h-4" /> },
  { key: 'COMEDY', label: 'Comedy & Stand-Up', icon: <Mic className="w-4 h-4" /> },
  { key: 'SUMMIT', label: 'Tech Summits', icon: <Cpu className="w-4 h-4" /> },
  { key: 'WORKSHOP', label: 'Workshops', icon: <BookOpen className="w-4 h-4" /> },
  { key: 'THEATER', label: 'Theater & Arts', icon: <Drama className="w-4 h-4" /> },
];

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [eventsError, setEventsError] = useState(false);

  useEffect(() => {
    eventService.getAll().then(setEvents).catch(() => setEventsError(true));
  }, []);

  const spotlight = events[0];

  return (
    <>
      {/* ── SPLIT OBSIDIAN HERO ──────────────────────────────────────────── */}
      <section className="stage-hero-bg py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left 7 cols */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 border border-emerald-500/30 bg-emerald-500/10 mb-6 animate-fade-up">
                <Sparkles className="w-3.5 h-3.5" />
                Live Venue Ticketing • Zero Overselling
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.06] text-white animate-fade-up delay-100">
                Front Row Seats.
                <br />
                <span className="gradient-text">Locked For You.</span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed animate-fade-up delay-200">
                Explore live concerts, comedy specials, and engineering summits. Pick exact VIP, Prime, or Standard auditorium seats, apply promo codes, and get printable E-Tickets in seconds.
              </p>

              {/* Category quick jump pills */}
              <div className="mt-8 flex flex-wrap gap-2.5 animate-fade-up delay-300">
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.key}
                    to={`/events?category=${c.key}`}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-slate-200 hover:text-emerald-200 text-xs font-semibold transition-all"
                  >
                    <span className="text-emerald-400">{c.icon}</span>
                    {c.label}
                  </Link>
                ))}
              </div>

              <div className="mt-9 flex flex-wrap gap-4 animate-fade-up delay-400">
                <Link to="/events" className="btn-primary text-sm px-7 py-3.5 rounded-full">
                  Explore Live Shows <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register"
                  className="px-7 py-3.5 rounded-full border border-white/20 text-white hover:bg-white/10 text-sm font-semibold transition-colors"
                >
                  Create Free Account
                </Link>
              </div>
            </div>

            {/* Right 5 cols: Spotlight Featured Show Card */}
            <div className="lg:col-span-5 animate-fade-up delay-200">
              <div className="bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl">
                <div className="flex items-center justify-between text-xs mb-4">
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-bold uppercase tracking-wider border border-amber-500/30">
                    Tonight&apos;s Spotlight
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-300 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Live Inventory
                  </span>
                </div>

                {spotlight ? (
                  <>
                    <h2 className="font-display font-bold text-2xl text-white leading-snug">
                      {spotlight.name}
                    </h2>
                    <p className="mt-2 text-sm text-slate-400 line-clamp-2">
                      {spotlight.description}
                    </p>

                    <div className="mt-5 space-y-2 text-xs text-slate-300 bg-white/5 rounded-2xl p-4 border border-white/10">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{spotlight.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-amber-400" />
                        <span>{new Date(spotlight.event_date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <span>Starting from <strong className="text-amber-300">₹{spotlight.price_inr ?? 599}</strong></span>
                        <span className="text-emerald-300 font-bold">
                          {spotlight.available} / {spotlight.capacity} open
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/events/${spotlight.id}`}
                      className="mt-5 w-full btn-primary py-3 rounded-xl text-sm"
                    >
                      Select Auditorium Seats <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                ) : (
                  <div className="py-10 text-center text-slate-400 text-sm">
                    Browse all live concerts, workshops &amp; comedy specials.
                  </div>
                )}

                {/* Promo strip */}
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-amber-400" />
                    Use code <strong className="text-white">WELCOME20</strong>
                  </span>
                  <span className="text-emerald-400 font-semibold">20% OFF</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PROMO OFFER RIBBON ───────────────────────────────────────────── */}
      <section className="bg-emerald-950 text-emerald-100 border-y border-emerald-900 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold">
          <span className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            <code className="text-amber-300">WELCOME20</code> — 20% off (up to ₹500)
          </span>
          <span className="hidden sm:inline text-emerald-700">•</span>
          <span>
            <code className="text-emerald-300">STAGE100</code> — Flat ₹100 off orders ₹500+
          </span>
          <span className="hidden sm:inline text-emerald-700">•</span>
          <span>
            <code className="text-teal-300">VIP15</code> — 15% off on 2+ seats
          </span>
        </div>
      </section>

      {/* ── LIVE SHOWS GRID ──────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Now Booking
            </span>
            <h2 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-slate-900">
              Featured Shows &amp; Summits
            </h2>
          </div>
          <Link
            to="/events"
            className="hidden sm:flex items-center gap-1.5 text-emerald-700 font-bold text-sm hover:gap-2.5 transition-all"
          >
            View all shows <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {eventsError ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-10 text-center text-amber-800">
            <p className="font-semibold">StagePass backend is offline</p>
            <p className="text-sm mt-1">Start PostgreSQL and the backend server, then refresh.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.slice(0, 6).map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ── BENTO ARCHITECTURE SECTION ───────────────────────────────────── */}
      <section className="bg-stone-100/80 border-y border-stone-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Under the Hood
            </span>
            <h2 className="mt-1 text-3xl font-display font-bold text-slate-900">
              Built for Zero-Conflict Seat Drops
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: <Shield className="w-5 h-5" />,
                title: 'Row-Locked Seats (G1)',
                desc: 'SELECT FOR UPDATE prevents two attendees from locking seat A1 at the exact same millisecond.',
              },
              {
                icon: <Clock className="w-5 h-5" />,
                title: '2-Min Countdown (G2)',
                desc: 'Unconfirmed holds automatically expire and release seats back to the auditorium map.',
              },
              {
                icon: <RefreshCw className="w-5 h-5" />,
                title: 'Idempotent Pay (G3)',
                desc: 'Safe retries via unique UUID idempotency keys ensure one booking per hold.',
              },
              {
                icon: <Lock className="w-5 h-5" />,
                title: 'Server-Verified Promos',
                desc: 'Tiered VIP/Prime pricing and promo discounts are computed strictly inside PostgreSQL transactions.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white border border-stone-200 rounded-2xl p-6 shadow-xs"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ───────────────────────────────────────────────────── */}
      <section className="stage-hero-bg py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            Grab your seats before the curtain rises.
          </h2>
          <p className="text-slate-300 mb-8">
            Try promo code <strong className="text-amber-300">WELCOME20</strong> on your first booking.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/events" className="btn-primary rounded-full px-7 py-3 text-sm">
              <CheckCircle2 className="w-4 h-4" /> Browse All Shows
            </Link>
            <Link
              to="/register"
              className="px-7 py-3 rounded-full border border-white/20 text-white hover:bg-white/10 text-sm font-semibold transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
