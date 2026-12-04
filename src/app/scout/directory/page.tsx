'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { ScoutShell } from '@/components/layout/ScoutShell';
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

export default function ScoutDirectoryPage() {
  const [players, setPlayers] = useState<ReadyPlayer[]>([]);
  const [search, setSearch] = useState('');
  const [sport, setSport] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (sport !== 'All') params.set('sport', sport);
      const res = await fetch(`/api/scout/players?${params.toString()}`);
      const json = await res.json();
      if (res.ok) setPlayers(json.readyPlayers ?? []);
    } finally {
      setLoading(false);
    }
  }, [search, sport]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  return (
    <ScoutShell pageTitle="Ready Player Directory">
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
            placeholder="Search Ready players..."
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

      {!loading && players.length === 0 && (
        <EmptyState
          icon="verified"
          title="No Ready players found"
          description="Only players with ≥75% attendance and ≥2 matches are listed in this directory."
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
    </ScoutShell>
  );
}
