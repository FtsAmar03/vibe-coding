'use client';

import React, { useEffect, useState } from 'react';
import { PlayerShell } from '@/components/layout/PlayerShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';
import type { PlayerDashboardResponse } from '../dashboard/page';

export default function PlayerAttendancePage() {
  const [data, setData] = useState<PlayerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/player/dashboard')
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PlayerShell pageTitle="My Attendance">
      {loading && <LoadingState rows={5} />}
      {!loading && data && (
        <>
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard
              label="Attendance Percentage"
              value={`${data.player.attendancePercentage}%`}
              valueColorClass={data.player.attendancePercentage >= 75 ? 'text-success' : 'text-warning'}
              subtitle="Threshold: ≥75%"
            />
            <KpiCard label="Present Sessions" value={data.player.presentSessions} />
            <KpiCard label="Total Closed Sessions" value={data.player.totalClosedSessions} />
          </section>

          {data.attendanceHistory.length === 0 ? (
            <EmptyState
              icon="fact_check"
              title="No attendance records yet"
              description="Closed training sessions for your sport will appear here."
            />
          ) : (
            <section className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-surface-container border-b border-outline">
                      <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                        Session Date
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                        Sport
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {data.attendanceHistory.map((row) => (
                      <tr key={row.sessionId}>
                        <td className="px-4 py-3 font-title text-title-md text-primary tabular-nums">
                          {formatDate(row.date)}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md">{row.sport}</td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            variant={row.status === 'Present' ? 'present' : 'absent'}
                            label={row.status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </PlayerShell>
  );
}
