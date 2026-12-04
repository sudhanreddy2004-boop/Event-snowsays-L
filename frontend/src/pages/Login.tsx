/**
 * Login.tsx — StagePass Centered Dark Editorial Sign-In Page
 * (visually distinct from split-left layouts).
 */

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff, Sparkles } from 'lucide-react';
import ErrorMessage from '../components/common/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/formatters';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'organizer' | 'user') => {
    setEmail(role === 'organizer' ? 'curator@stagepass.dev' : 'maya@stagepass.dev');
    setPassword('Password123!');
  };

  return (
    <div className="stage-hero-bg min-h-[84vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-stone-200 relative z-10">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-amber-500 rounded-xl flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-slate-950" />
          </div>
          <span className="font-display font-bold text-xl text-slate-900">
            Stage<span className="text-emerald-600">Pass</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5 mb-1">
          <LogIn className="w-5 h-5 text-emerald-600" />
          <h1 className="text-2xl font-display font-bold text-slate-900">Sign in to StagePass</h1>
        </div>
        <p className="text-slate-500 text-sm mb-6">Access your held seats and printable E-Tickets.</p>

        {error && <div className="mb-5"><ErrorMessage message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maya@stagepass.dev"
              className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-stone-200 rounded-xl px-4 py-2.5 pr-11 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-500">
          New to StagePass?{' '}
          <Link to="/register" className="text-emerald-700 font-bold hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-6 bg-stone-50 border border-stone-200 rounded-2xl p-4">
          <p className="text-xs font-bold text-slate-600 mb-2.5 uppercase tracking-wider">Quick Demo Sign-In</p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => fillDemo('user')}
              className="w-full text-left text-xs bg-white border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50 rounded-xl px-3 py-2 transition-all"
            >
              <span className="font-bold text-slate-800">Attendee:</span>{' '}
              <span className="text-slate-500">maya@stagepass.dev / Password123!</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('organizer')}
              className="w-full text-left text-xs bg-white border border-stone-200 hover:border-amber-400 hover:bg-amber-50 rounded-xl px-3 py-2 transition-all"
            >
              <span className="font-bold text-slate-800">Show Curator:</span>{' '}
              <span className="text-slate-500">curator@stagepass.dev / Password123!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
