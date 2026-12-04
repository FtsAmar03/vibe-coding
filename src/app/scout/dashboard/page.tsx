'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ScoutShell } from '@/components/layout/ScoutShell';
import { KpiCard } from '@/components/ui/KpiCard';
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

export default function ScoutDashboardPage() {
  const [kpis, setKpis] = useState<{
    totalReady: number;
    sportCounts: Record<string, number>;
  } | null>(null);
  const [players, setPlayers] = useState<ReadyPlayer[]>([]);
  const [search, setSearch] = useState('');
  const [sport, setSport] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadScoutData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (sport !== 'All') params.set('sport', sport);
      const res = await fetch(`/api/scout/dashboard?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load scout dashboard.');
      setKpis(json.kpis);
      setPlayers(json.readyPlayers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load scout dashboard.');
    } finally {
      setLoading(false);
    }
  }, [search, sport]);

  useEffect(() => {
    loadScoutData();
  }, [loadScoutData]);

  return (
    <ScoutShell pageTitle="Scout Dashboard">
      {kpis && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
          <KpiCard
            label="Total Ready Players"
            value={kpis.totalReady}
            badge={<StatusBadge variant="verified" label="Verified" />}
            subtitle="≥75% attendance & ≥2 matches"
          />
          <KpiCard
            label="Football Ready"
            value={kpis.sportCounts['Football'] ?? 0}
            valueColorClass="text-secondary"
            subtitle="Eligible Football pool"
          />
          <KpiCard
            label="Cricket Ready"
            value={kpis.sportCounts['Cricket'] ?? 0}
            subtitle="Eligible Cricket pool"
          />
        </section>
      )}

      {/* Search & Sport Filters */}
      <section className="bg-surface border border-outline rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <span
            className="material-symbols-outlined text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 text-headline-sm"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search eligible players..."
            className="w-full pl-9 pr-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          />
        </div>

        <select
          value={sport}
          onChange={(e) => setSport(e.target.value)}
          aria-label="Filter by sport"
          className="rounded border border-outline bg-surface px-3 py-2 text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
        >
          <option value="All">All Sports</option>
          <option value="Football">Football</option>
          <option value="Cricket">Cricket</option>
          <option value="Athletics">Athletics</option>
        </select>
      </section>

      {loading && <LoadingState rows={4} />}
      {error && (
        <div className="bg-error-container border border-error/30 rounded-lg p-4 text-on-error-container">
          {error}
        </div>
      )}

      {!loading && !error && players.length === 0 && (
        <EmptyState
          icon="verified"
          title="No Ready players match your filter"
          description="Only players meeting ≥75% attendance and ≥2 matches are visible to scouts."
        />
      )}

      {!loading && !error && players.length > 0 && (
        <section className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-outline">
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Player
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Age
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Sport
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Attendance
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Matches
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Avg Score
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Eligibility
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {players.map((p) => (
                  <tr key={p.playerId} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-title text-title-md text-primary">{p.fullName}</td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">{p.age}</td>
                    <td className="px-4 py-3 font-body text-body-md">{p.sport}</td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums text-success">
                      {p.attendancePercentage}%
                    </td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">
                      {p.matchesPlayed}
                    </td>
                    <td className="px-4 py-3 font-title text-title-md text-secondary tabular-nums">
                      {p.averageScore}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge variant="ready" label="Ready" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </ScoutShell>
  );
}
