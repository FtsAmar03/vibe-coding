'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CoachShell } from '@/components/layout/CoachShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';

interface DashboardData {
  kpis: {
    totalPlayers: number;
    totalSessions: number;
    totalMatches: number;
    averageAttendance: number;
    readyPlayers: number;
    notReadyPlayers: number;
  };
  chartData: { label: string; shortLabel: string; sport: string; percentage: number }[];
  recentActivities: { type: 'session' | 'match'; title: string; date: string }[];
}

export default function CoachDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadDashboard() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/coach/dashboard');
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load dashboard.');
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <CoachShell pageTitle="Coach Dashboard">
      {/* Welcome Banner */}
      <section className="bg-surface border border-outline rounded-lg p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-headline-lg text-primary">Academy Operations Overview</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Manage players, daily training sessions, attendance locks, match scores, and trial readiness.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/coach/sessions"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              add
            </span>
            <span>Open New Session</span>
          </Link>
          <Link
            href="/coach/players"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-outline bg-surface text-primary font-label text-label-lg hover:bg-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
              person_add
            </span>
            <span>Manage Players</span>
          </Link>
        </div>
      </section>

      {loading && <LoadingState rows={5} />}

      {error && (
        <div className="bg-error-container border border-error/30 rounded-lg p-4 flex items-center justify-between gap-4 text-on-error-container">
          <span className="font-body text-body-md">{error}</span>
          <button
            type="button"
            onClick={loadDashboard}
            className="px-3 py-1.5 rounded bg-surface text-primary border border-outline font-label text-label-md"
          >
            Retry
          </button>
        </div>
      )}

      {data && !loading && (
        <>
          {/* 6 KPI Summary Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            <KpiCard
              label="Total Players"
              value={data.kpis.totalPlayers}
              subtitle="Registered academy roster"
            />
            <KpiCard
              label="Total Practice Sessions"
              value={data.kpis.totalSessions}
              subtitle="Open & closed training sessions"
            />
            <KpiCard
              label="Total Matches"
              value={data.kpis.totalMatches}
              subtitle="Linked to closed sessions"
            />
            <KpiCard
              label="Average Attendance"
              value={`${data.kpis.averageAttendance}%`}
              valueColorClass="text-secondary"
              subtitle="Across closed sport sessions"
            />
            <KpiCard
              label="Ready Players"
              value={data.kpis.readyPlayers}
              valueColorClass="text-success"
              badge={<StatusBadge variant="ready" label="Ready" />}
              subtitle="≥75% attendance & ≥2 matches"
            />
            <KpiCard
              label="Not Ready Players"
              value={data.kpis.notReadyPlayers}
              valueColorClass="text-warning"
              badge={<StatusBadge variant="not-ready" label="Not Ready" />}
              subtitle="Below readiness threshold"
            />
          </section>

          {/* Attendance Overview Chart (2 cols) + Recent Activities (1 col) */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-surface border border-outline rounded-lg p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-headline text-headline-sm text-primary">
                    Closed Session Attendance Overview
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Percentage of players present per closed session (75% readiness benchmark)
                  </p>
                </div>
                <span className="font-mono text-mono-sm px-2.5 py-1 rounded bg-surface-container text-primary">
                  Target: 75%
                </span>
              </div>

              {data.chartData.length === 0 ? (
                <EmptyState
                  icon="bar_chart"
                  title="No closed sessions yet"
                  description="Close a training session after marking attendance to view attendance trends."
                />
              ) : (
                <div className="relative pt-4">
                  {/* 75% Reference Line */}
                  <div
                    className="absolute left-0 right-0 border-t border-dashed border-success pointer-events-none"
                    style={{ bottom: 'calc(2rem + 75% * 1.4px)' }}
                    aria-hidden="true"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 items-end h-48 pt-6">
                    {data.chartData.map((bar, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                        <span className="font-label text-label-md text-primary tabular-nums">
                          {bar.percentage}%
                        </span>
                        <div className="w-full max-w-[44px] bg-surface-container rounded-t-md h-32 flex items-end overflow-hidden">
                          <div
                            className={`w-full rounded-t-md transition-all ${
                              bar.percentage >= 75 ? 'bg-secondary' : 'bg-warning'
                            }`}
                            style={{ height: `${Math.max(bar.percentage, 4)}%` }}
                            title={bar.label}
                          />
                        </div>
                        <span className="font-body text-body-sm text-on-surface-variant text-center truncate w-full">
                          {bar.shortLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-surface border border-outline rounded-lg p-6 shadow-sm flex flex-col gap-4">
              <h3 className="font-headline text-headline-sm text-primary">Recent Activities</h3>
              {data.recentActivities.length === 0 ? (
                <p className="font-body text-body-md text-on-surface-variant">
                  No recent sessions or matches recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-outline-variant">
                  {data.recentActivities.map((act, idx) => (
                    <li key={idx} className="py-3 flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                          {act.type === 'session' ? 'calendar_month' : 'scoreboard'}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-title text-title-md text-primary truncate">{act.title}</p>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {formatDate(act.date)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </CoachShell>
  );
}
