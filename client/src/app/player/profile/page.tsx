'use client';

import React, { useEffect, useState } from 'react';
import { PlayerShell } from '@/components/layout/PlayerShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import type { PlayerDashboardResponse } from '../dashboard/page';

export default function PlayerProfilePage() {
  const [data, setData] = useState<PlayerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/player/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PlayerShell pageTitle="My Profile">
      {loading && <LoadingState rows={4} />}
      {!loading && data && (
        <section className="bg-surface border border-outline rounded-lg p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-outline pb-4">
            <div>
              <h2 className="font-headline text-headline-md text-primary">{data.player.fullName}</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {data.academy.name} · {data.academy.location}
              </p>
            </div>
            <StatusBadge
              variant={data.player.isReady ? 'ready' : 'not-ready'}
              label={data.player.isReady ? 'Ready' : 'Not Ready'}
            />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <dt className="font-label text-label-md text-on-surface-variant uppercase">Sport</dt>
              <dd className="font-title text-title-md text-primary mt-1">{data.player.sport}</dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-on-surface-variant uppercase">Age</dt>
              <dd className="font-title text-title-md text-primary mt-1 tabular-nums">
                {data.player.age}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-on-surface-variant uppercase">
                Attendance Rate
              </dt>
              <dd className="font-title text-title-md text-primary mt-1 tabular-nums">
                {data.player.attendancePercentage}% ({data.player.presentSessions}/
                {data.player.totalClosedSessions})
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-md text-on-surface-variant uppercase">
                Matches Played
              </dt>
              <dd className="font-title text-title-md text-primary mt-1 tabular-nums">
                {data.player.matchesPlayed}
              </dd>
            </div>
          </dl>
        </section>
      )}
    </PlayerShell>
  );
}
