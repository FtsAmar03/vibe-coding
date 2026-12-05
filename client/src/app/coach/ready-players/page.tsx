'use client';

import React, { useEffect, useState } from 'react';
import { CoachShell } from '@/components/layout/CoachShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';

interface ReadyPlayer {
  playerId: string;
  fullName: string;
  age: number;
  sport: string;
  attendancePercentage: number;
  matchesPlayed: number;
  averageScore: number;
}

export default function CoachReadyPlayersPage() {
  const [players, setPlayers] = useState<ReadyPlayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/players')
      .then((r) => r.json())
      .then((json) => {
        const list = (json.players ?? []).filter((p: ReadyPlayer & { isReady: boolean }) => p.isReady);
        setPlayers(list);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <CoachShell pageTitle="Ready Players">
      <section className="bg-surface border border-outline rounded-lg p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-primary">
            Verified Trial-Ready Pool
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Automatically qualified: ≥75% attendance across closed sessions &amp; ≥2 matches played.
          </p>
        </div>
        <StatusBadge variant="ready" label={`${players.length} Ready`} />
      </section>

      {loading && <LoadingState rows={4} />}

      {!loading && players.length === 0 && (
        <EmptyState
          icon="verified"
          title="No Ready players yet"
          description="Players automatically appear here once they reach ≥75% attendance and ≥2 matches."
        />
      )}

      {!loading && players.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {players.map((p) => (
            <article
              key={p.playerId}
              className="bg-surface border border-outline rounded-lg p-5 shadow-sm flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-headline text-headline-sm text-primary">{p.fullName}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {p.sport} · Age {p.age}
                  </p>
                </div>
                <StatusBadge variant="ready" label="Ready" />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant tabular-nums">
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant uppercase">
                    Attendance
                  </p>
                  <p className="font-title text-title-md text-success">{p.attendancePercentage}%</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant uppercase">
                    Matches
                  </p>
                  <p className="font-title text-title-md text-primary">{p.matchesPlayed}</p>
                </div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant uppercase">
                    Avg Score
                  </p>
                  <p className="font-title text-title-md text-secondary">{p.averageScore}</p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </CoachShell>
  );
}
