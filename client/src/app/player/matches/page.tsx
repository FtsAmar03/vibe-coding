'use client';

import React, { useEffect, useState } from 'react';
import { PlayerShell } from '@/components/layout/PlayerShell';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';
import type { PlayerDashboardResponse } from '../dashboard/page';

export default function PlayerMatchesPage() {
  const [data, setData] = useState<PlayerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/player/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PlayerShell pageTitle="My Matches">
      {loading && <LoadingState rows={4} />}
      {!loading && data && data.matchHistory.length === 0 && (
        <EmptyState
          icon="scoreboard"
          title="No matches played yet"
          description="Matches you participate in after attending a closed training session will appear here."
        />
      )}
      {!loading && data && data.matchHistory.length > 0 && (
        <section className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-outline">
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Match Date
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Opponent
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Sport
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Score
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {data.matchHistory.map((m) => (
                  <tr key={m.matchId}>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">
                      {formatDate(m.matchDate)}
                    </td>
                    <td className="px-4 py-3 font-title text-title-md text-primary">
                      vs {m.opponentName}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md">{m.sport}</td>
                    <td className="px-4 py-3 font-title text-title-md text-secondary tabular-nums">
                      {m.score}
                    </td>
                    <td className="px-4 py-3 font-body text-body-sm text-on-surface-variant">
                      {m.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </PlayerShell>
  );
}
