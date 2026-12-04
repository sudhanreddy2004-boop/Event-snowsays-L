/**
 * Footer.tsx — StagePass dark obsidian footer.
 */

import { Link } from 'react-router-dom';
import { Sparkles, Shield, Zap, Clock, Lock, TrendingUp } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 mt-auto border-t border-white/10">
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-wrap gap-3 justify-center">
            {[
              { icon: <Shield className="w-3.5 h-3.5" />, label: 'G1 Row-Locked Inventory' },
              { icon: <Clock className="w-3.5 h-3.5" />, label: 'G2 Auto-Release Holds' },
              { icon: <Zap className="w-3.5 h-3.5" />, label: 'G3 Idempotent Checkout' },
              { icon: <Lock className="w-3.5 h-3.5" />, label: 'G4 JWT Scoped Auth' },
              { icon: <TrendingUp className="w-3.5 h-3.5" />, label: 'G5 Live Ledger Math' },
            ].map(({ icon, label }) => (
              <span
                key={label}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 border border-white/10 rounded-full px-3 py-1.5 hover:border-emerald-500/40 hover:text-emerald-300 transition-colors"
              >
                <span className="text-emerald-400">{icon}</span>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-xl flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                Stage<span className="text-emerald-400">Pass</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500 max-w-xs">
              Live concerts, stand-up tours, workshops &amp; summits with interactive VIP/Prime/Standard venue seating and promo codes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-2">
              <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Discover</h4>
              <Link to="/events" className="block hover:text-emerald-300 transition-colors">All Shows</Link>
              <Link to="/my-holds" className="block hover:text-emerald-300 transition-colors">Active Holds</Link>
              <Link to="/my-bookings" className="block hover:text-emerald-300 transition-colors">E-Tickets</Link>
            </div>
            <div className="space-y-2">
              <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Account</h4>
              <Link to="/login" className="block hover:text-emerald-300 transition-colors">Sign In</Link>
              <Link to="/register" className="block hover:text-emerald-300 transition-colors">Register</Link>
              <Link to="/organizer" className="block hover:text-emerald-300 transition-colors">Curator Studio</Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 text-xs uppercase tracking-wider">Promo Codes</h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p><code className="text-emerald-400 font-bold">WELCOME20</code> — 20% off up to ₹500</p>
              <p><code className="text-amber-400 font-bold">STAGE100</code> — Flat ₹100 off ₹500+</p>
              <p><code className="text-teal-400 font-bold">VIP15</code> — 15% off on 2+ seats</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
          <p>© 2026 StagePass Live Ticketing. Powered by PostgreSQL Row-Level Locking.</p>
          <p>React • TypeScript • Express • PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
