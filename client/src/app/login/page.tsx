'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Sign in failed. Please check your credentials.');
        return;
      }
      router.push(data.redirectTo || '/');
      router.refresh();
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="lg:w-5/12 bg-primary text-on-primary p-8 lg:p-12 flex flex-col justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-on-secondary text-headline-md" aria-hidden="true">
              sports_soccer
            </span>
          </div>
          <div>
            <p className="font-title text-title-md text-on-primary leading-tight">Apex Academy Pro</p>
            <p className="font-body text-body-sm text-navy-300">Sports Academy Management System</p>
          </div>
        </div>

        <div className="my-10 space-y-4">
          <h1 className="font-headline text-headline-lg lg:text-display-lg text-on-primary">
            Centralized Academy Operations &amp; Scouting Readiness
          </h1>
          <p className="font-body text-body-lg text-navy-300 max-w-md">
            Track daily training sessions, verify attendance records, record match scores, and identify trial-ready players with precision.
          </p>
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg">
            <div className="rounded-lg bg-navy-800 border border-navy-700 p-3">
              <p className="font-label text-label-md text-navy-300 uppercase">Coach</p>
              <p className="font-body text-body-sm text-on-primary mt-0.5">Full Operations</p>
            </div>
            <div className="rounded-lg bg-navy-800 border border-navy-700 p-3">
              <p className="font-label text-label-md text-navy-300 uppercase">Player</p>
              <p className="font-body text-body-sm text-on-primary mt-0.5">Personal Record</p>
            </div>
            <div className="rounded-lg bg-navy-800 border border-navy-700 p-3">
              <p className="font-label text-label-md text-navy-300 uppercase">Scout</p>
              <p className="font-body text-body-sm text-on-primary mt-0.5">Ready Pool Only</p>
            </div>
          </div>
        </div>

        <p className="font-body text-body-sm text-navy-300">
          Eligibility threshold: ≥75% attendance &amp; ≥2 matches played
        </p>
      </div>

      {/* Right Sign-In Card */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="font-headline text-headline-lg text-primary">Sign in to your portal</h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Enter your academy credentials to continue.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg bg-error-container border border-error/30 px-4 py-3 flex items-start gap-2.5 text-on-error-container"
            >
              <span className="material-symbols-outlined text-headline-sm shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <span className="font-body text-body-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block font-label text-label-lg text-primary mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="coach@academy.com"
                className="w-full px-3.5 py-2.5 rounded border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>

            <div>
              <label htmlFor="password" className="block font-label text-label-lg text-primary mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 transition-colors duration-state-change disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && (
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  arrow_forward
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
