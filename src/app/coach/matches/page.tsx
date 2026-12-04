'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CoachShell } from '@/components/layout/CoachShell';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, toIsoDateInput } from '@/lib/utils';

interface MatchRow {
  _id: string;
  matchDate: string;
  sport: string;
  opponentName: string;
  relatedSessionId: string;
  participantCount: number;
}

interface ClosedSessionOption {
  _id: string;
  date: string;
  sport: string;
  status: 'Open' | 'Closed';
}

interface EligiblePlayer {
  playerId: string;
  fullName: string;
  age: number;
  sport: string;
}

export default function CoachMatchesPage() {
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [closedSessions, setClosedSessions] = useState<ClosedSessionOption[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [eligiblePlayers, setEligiblePlayers] = useState<EligiblePlayer[]>([]);
  const [scores, setScores] = useState<Record<string, { score: string; notes: string }>>({});
  const [loading, setLoading] = useState(true);
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [savingScores, setSavingScores] = useState(false);

  // Create Match modal
  const [modalOpen, setModalOpen] = useState(false);
  const [relatedSessionId, setRelatedSessionId] = useState('');
  const [opponentName, setOpponentName] = useState('');
  const [creatingMatch, setCreatingMatch] = useState(false);

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadMatchesAndSessions = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, sRes] = await Promise.all([
        fetch('/api/matches'),
        fetch('/api/sessions?status=Closed'),
      ]);
      const mJson = await mRes.json();
      const sJson = await sRes.json();

      if (mRes.ok && mJson.matches) {
        setMatches(mJson.matches);
        if (!selectedMatchId && mJson.matches.length > 0) {
          setSelectedMatchId(mJson.matches[0]._id);
        }
      }
      if (sRes.ok && sJson.sessions) {
        setClosedSessions(sJson.sessions);
        if (!relatedSessionId && sJson.sessions.length > 0) {
          setRelatedSessionId(sJson.sessions[0]._id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [selectedMatchId, relatedSessionId]);

  const loadScoreSheet = useCallback(async (matchId: string) => {
    if (!matchId) return;
    setLoadingSheet(true);
    try {
      const res = await fetch(`/api/matches/${matchId}/performance`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load match score sheet.');
      setEligiblePlayers(json.eligiblePlayers);

      const initialScores: Record<string, { score: string; notes: string }> = {};
      for (const p of json.eligiblePlayers as EligiblePlayer[]) {
        initialScores[p.playerId] = { score: '', notes: '' };
      }
      for (const perf of json.performances as {
        playerId: string;
        score: number;
        notes: string;
      }[]) {
        initialScores[perf.playerId] = {
          score: String(perf.score),
          notes: perf.notes ?? '',
        };
      }
      setScores(initialScores);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Unable to load score sheet.',
        type: 'error',
      });
    } finally {
      setLoadingSheet(false);
    }
  }, []);

  useEffect(() => {
    loadMatchesAndSessions();
  }, [loadMatchesAndSessions]);

  useEffect(() => {
    loadScoreSheet(selectedMatchId);
  }, [selectedMatchId, loadScoreSheet]);

  async function handleCreateMatch(e: React.FormEvent) {
    e.preventDefault();
    const session = closedSessions.find((s) => s._id === relatedSessionId);
    if (!session) {
      setToast({ message: 'Please select a closed training session.', type: 'error' });
      return;
    }
    setCreatingMatch(true);
    try {
      const res = await fetch('/api/matches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          relatedSessionId: session._id,
          matchDate: toIsoDateInput(session.date),
          sport: session.sport,
          opponentName,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to create match.');

      setModalOpen(false);
      setOpponentName('');
      setToast({ message: 'Match created. Record scores for Present players.', type: 'success' });
      await loadMatchesAndSessions();
      setSelectedMatchId(json.match._id);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to create match.',
        type: 'error',
      });
    } finally {
      setCreatingMatch(false);
    }
  }

  async function handleSaveScores(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMatchId) return;

    const entries = Object.entries(scores)
      .filter(([, val]) => val.score.trim() !== '')
      .map(([playerId, val]) => ({
        playerId,
        score: Number(val.score),
        notes: val.notes,
      }));

    if (entries.length === 0) {
      setToast({ message: 'Enter at least one player score before saving.', type: 'error' });
      return;
    }

    setSavingScores(true);
    try {
      const res = await fetch(`/api/matches/${selectedMatchId}/performance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to save match scores.');
      setToast({ message: 'Match scores saved.', type: 'success' });
      loadMatchesAndSessions();
      loadScoreSheet(selectedMatchId);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to save scores.',
        type: 'error',
      });
    } finally {
      setSavingScores(false);
    }
  }

  return (
    <CoachShell pageTitle="Match Management">
      {/* Header Action Bar */}
      <section className="bg-surface border border-outline rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-sm text-primary">
            Matches &amp; Eligible Score Sheet
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Only players marked Present in the linked Closed session are eligible to participate.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90"
        >
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
            add
          </span>
          <span>Create Match</span>
        </button>
      </section>

      {loading && <LoadingState rows={4} />}

      {!loading && matches.length === 0 && (
        <EmptyState
          icon="scoreboard"
          title="No matches recorded yet"
          description="Close a training session first, then create a match linked to that session."
        />
      )}

      {!loading && matches.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Match Listing (7 cols) */}
          <section className="lg:col-span-7 bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-outline">
              <h3 className="font-headline text-headline-sm text-primary">Recorded Matches</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container border-b border-outline">
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                      Date
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                      Opponent
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                      Sport
                    </th>
                    <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase text-right">
                      Scored
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {matches.map((m) => {
                    const active = m._id === selectedMatchId;
                    return (
                      <tr
                        key={m._id}
                        onClick={() => setSelectedMatchId(m._id)}
                        className={`cursor-pointer transition-colors duration-state-change ${
                          active ? 'bg-secondary-container' : 'hover:bg-surface-container-low'
                        }`}
                      >
                        <td className="px-4 py-3 font-body text-body-md tabular-nums">
                          {formatDate(m.matchDate)}
                        </td>
                        <td className="px-4 py-3 font-title text-title-md text-primary">
                          vs {m.opponentName}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md">{m.sport}</td>
                        <td className="px-4 py-3 font-body text-body-md tabular-nums text-right">
                          {m.participantCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Active Score Sheet (5 cols) */}
          <section className="lg:col-span-5 bg-surface border border-outline rounded-lg shadow-sm p-5 flex flex-col gap-4">
            <div>
              <h3 className="font-headline text-headline-sm text-primary">
                Eligible Present Players Pool
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Enter scores for Present players in the selected match.
              </p>
            </div>

            {loadingSheet ? (
              <LoadingState rows={3} />
            ) : eligiblePlayers.length === 0 ? (
              <p className="font-body text-body-md text-on-surface-variant">
                No players were marked Present in the linked session.
              </p>
            ) : (
              <form onSubmit={handleSaveScores} className="space-y-3">
                {eligiblePlayers.map((p) => (
                  <div
                    key={p.playerId}
                    className="p-3 rounded-lg border border-outline bg-surface-container-low space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-title-md text-primary">{p.fullName}</span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {p.sport}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        placeholder="Score"
                        value={scores[p.playerId]?.score ?? ''}
                        onChange={(e) =>
                          setScores((prev) => ({
                            ...prev,
                            [p.playerId]: {
                              score: e.target.value,
                              notes: prev[p.playerId]?.notes ?? '',
                            },
                          }))
                        }
                        className="col-span-1 px-2.5 py-1.5 rounded border border-outline bg-surface text-body-md tabular-nums focus:outline-none focus:border-secondary"
                      />
                      <input
                        type="text"
                        placeholder="Performance notes (optional)"
                        value={scores[p.playerId]?.notes ?? ''}
                        onChange={(e) =>
                          setScores((prev) => ({
                            ...prev,
                            [p.playerId]: {
                              score: prev[p.playerId]?.score ?? '',
                              notes: e.target.value,
                            },
                          }))
                        }
                        className="col-span-2 px-2.5 py-1.5 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={savingScores}
                  className="w-full py-2.5 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 disabled:opacity-50"
                >
                  {savingScores ? 'Saving Scores...' : 'Save Match Scores'}
                </button>
              </form>
            )}
          </section>
        </div>
      )}

      {/* Create Match Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Match"
        subtitle="Match date and sport automatically align with the selected Closed session."
      >
        <form onSubmit={handleCreateMatch} className="space-y-4">
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">
              Related Closed Session
            </label>
            <select
              required
              value={relatedSessionId}
              onChange={(e) => setRelatedSessionId(e.target.value)}
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary"
            >
              {closedSessions.length === 0 && (
                <option value="">No closed sessions available</option>
              )}
              {closedSessions.map((s) => (
                <option key={s._id} value={s._id}>
                  {formatDate(s.date)} · {s.sport} (Closed)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">
              Opponent Name
            </label>
            <input
              type="text"
              required
              value={opponentName}
              onChange={(e) => setOpponentName(e.target.value)}
              placeholder="Ranchi United FC"
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary"
            />
          </div>
          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded border border-outline text-primary font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingMatch || closedSessions.length === 0}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg disabled:opacity-50"
            >
              {creatingMatch ? 'Creating...' : 'Create Match'}
            </button>
          </div>
        </form>
      </Modal>

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
      )}
    </CoachShell>
  );
}
