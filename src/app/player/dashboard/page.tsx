'use client';

import React, { useEffect, useState } from 'react';
import { PlayerShell } from '@/components/layout/PlayerShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { formatDate, getInitials } from '@/lib/utils';

export interface PlayerDashboardResponse {
  academy: { name: string; location?: string };
  player: {
    playerId: string;
    fullName: string;
    age: number;
    sport: string;
    presentSessions: number;
    totalClosedSessions: number;
    attendancePercentage: number;
    matchesPlayed: number;
    averageScore: number;
    isReady: boolean;
  };
  attendanceHistory: { sessionId: string; date: string; sport: string; status: 'Present' | 'Absent' }[];
  matchHistory: {
    matchId: string;
    matchDate: string;
    sport: string;
    opponentName: string;
    score: number;
    notes: string;
  }[];
}

export default function PlayerDashboardPage() {
  const [data, setData] = useState<PlayerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/player/dashboard')
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? 'Failed to load player record.');
        return json;
      })
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load record.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PlayerShell pageTitle="Player Dashboard">
      {loading && <LoadingState rows={5} />}
      {error && (
        <div className="bg-error-container border border-error/30 rounded-lg p-4 text-on-error-container">
          {error}
        </div>
      )}
      {data && !loading && (
        <>
          {/* Welcome & Personal Profile Summary */}
          <section className="bg-surface border border-outline rounded-lg p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-headline-md shrink-0">
                {getInitials(data.player.fullName)}
              </div>
              <div>
                <h2 className="font-headline text-headline-lg text-primary">
                  Welcome, {data.player.fullName}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Age {data.player.age} · {data.player.sport} · {data.academy.name}
                </p>
              </div>
            </div>
            <StatusBadge
              variant={data.player.isReady ? 'ready' : 'not-ready'}
              label={`Trial Status: ${data.player.isReady ? 'Ready' : 'Not Ready'}`}
            />
          </section>

          {/* Personal KPIs */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            <KpiCard
              label="My Attendance"
              value={`${data.player.attendancePercentage}%`}
              valueColorClass={data.player.attendancePercentage >= 75 ? 'text-success' : 'text-warning'}
              subtitle={`${data.player.presentSessions} Present of ${data.player.totalClosedSessions} closed sessions`}
            />
            <KpiCard
              label="Matches Played"
              value={data.player.matchesPlayed}
              subtitle={
                data.player.matchesPlayed >= 2
                  ? 'Meets ≥2 match requirement'
                  : 'Needs ≥2 matches for Ready status'
              }
            />
            <KpiCard
              label="Average Match Score"
              value={data.player.averageScore}
              valueColorClass="text-secondary"
              subtitle="Across recorded matches"
            />
          </section>

          {/* Recent Match Performance + Attendance History */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-outline">
                <h3 className="font-headline text-headline-sm text-primary">Recent Match Scores</h3>
              </div>
              {data.matchHistory.length === 0 ? (
                <p className="p-5 font-body text-body-md text-on-surface-variant">
                  No matches recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-outline-variant">
                  {data.matchHistory.slice(0, 5).map((m) => (
                    <li key={m.matchId} className="px-5 py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-title text-title-md text-primary">vs {m.opponentName}</p>
                        <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {formatDate(m.matchDate)} · {m.sport}
                        </p>
                      </div>
                      <span className="font-headline text-headline-sm text-secondary tabular-nums">
                        {m.score}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-outline">
                <h3 className="font-headline text-headline-sm text-primary">
                  Recent Closed Sessions
                </h3>
              </div>
              {data.attendanceHistory.length === 0 ? (
                <p className="p-5 font-body text-body-md text-on-surface-variant">
                  No closed session attendance yet.
                </p>
              ) : (
                <ul className="divide-y divide-outline-variant">
                  {data.attendanceHistory.slice(0, 5).map((a) => (
                    <li
                      key={a.sessionId}
                      className="px-5 py-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-title text-title-md text-primary tabular-nums">
                          {formatDate(a.date)}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">{a.sport}</p>
                      </div>
                      <StatusBadge
                        variant={a.status === 'Present' ? 'present' : 'absent'}
                        label={a.status}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      )}
    </PlayerShell>
  );
}
