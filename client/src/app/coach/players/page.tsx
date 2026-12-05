'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CoachShell } from '@/components/layout/CoachShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';

interface PlayerRow {
  playerId: string;
  fullName: string;
  age: number;
  sport: string;
  userId: string | null;
  presentSessions: number;
  totalClosedSessions: number;
  attendancePercentage: number;
  matchesPlayed: number;
  averageScore: number;
  isReady: boolean;
}

export default function CoachPlayersPage() {
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [search, setSearch] = useState('');
  const [sport, setSport] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Add / Edit Player modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PlayerRow | null>(null);
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('18');
  const [playerSport, setPlayerSport] = useState('Football');
  const [saving, setSaving] = useState(false);

  // Account creation modal
  const [accountModalPlayer, setAccountModalPlayer] = useState<PlayerRow | null>(null);
  const [accountEmail, setAccountEmail] = useState('');
  const [accountPassword, setAccountPassword] = useState('');
  const [creatingAccount, setCreatingAccount] = useState(false);

  const loadPlayers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (sport !== 'All') params.set('sport', sport);
      const res = await fetch(`/api/players?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load players.');
      setPlayers(json.players);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load players.');
    } finally {
      setLoading(false);
    }
  }, [search, sport]);

  useEffect(() => {
    loadPlayers();
  }, [loadPlayers]);

  function openAddModal() {
    setEditingPlayer(null);
    setFullName('');
    setAge('18');
    setPlayerSport('Football');
    setModalOpen(true);
  }

  function openEditModal(player: PlayerRow) {
    setEditingPlayer(player);
    setFullName(player.fullName);
    setAge(String(player.age));
    setPlayerSport(player.sport);
    setModalOpen(true);
  }

  async function handleSavePlayer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingPlayer ? `/api/players/${editingPlayer.playerId}` : '/api/players';
      const method = editingPlayer ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          age: Number(age),
          sport: playerSport,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to save player.');

      setModalOpen(false);
      setToast({
        message: editingPlayer ? 'Player updated successfully.' : 'Player added to roster.',
        type: 'success',
      });
      loadPlayers();
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to save player.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!accountModalPlayer) return;
    setCreatingAccount(true);
    try {
      const res = await fetch('/api/auth/register-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: accountModalPlayer.fullName,
          email: accountEmail,
          password: accountPassword,
          role: 'Player',
          playerId: accountModalPlayer.playerId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to create login account.');

      setAccountModalPlayer(null);
      setAccountEmail('');
      setAccountPassword('');
      setToast({ message: 'Player login account created and linked.', type: 'success' });
      loadPlayers();
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to create account.',
        type: 'error',
      });
    } finally {
      setCreatingAccount(false);
    }
  }

  return (
    <CoachShell pageTitle="Players">
      {/* Toolbar: Search, Sport Filter, Add Player */}
      <section className="bg-surface border border-outline rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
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
              placeholder="Search players by name..."
              className="w-full pl-9 pr-3 py-2 rounded border border-outline bg-surface text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>

          <select
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            aria-label="Filter by sport"
            className="rounded border border-outline bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          >
            <option value="All">All Sports</option>
            <option value="Football">Football</option>
            <option value="Cricket">Cricket</option>
            <option value="Athletics">Athletics</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
            person_add
          </span>
          <span>Add Player</span>
        </button>
      </section>

      {loading && <LoadingState rows={5} />}

      {error && (
        <div className="bg-error-container border border-error/30 rounded-lg p-4 text-on-error-container">
          {error}
        </div>
      )}

      {!loading && !error && players.length === 0 && (
        <EmptyState
          icon="groups"
          title="No players found"
          description="Add your first academy player or adjust your search and sport filters."
          action={
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg"
            >
              Add Player
            </button>
          }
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
                    Status
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {players.map((player) => (
                  <tr key={player.playerId} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3">
                      <p className="font-title text-title-md text-primary">{player.fullName}</p>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {player.userId ? 'Login linked' : 'No login account'}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">{player.age}</td>
                    <td className="px-4 py-3 font-body text-body-md">{player.sport}</td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">
                      {player.attendancePercentage}%{' '}
                      <span className="text-body-sm text-on-surface-variant">
                        ({player.presentSessions}/{player.totalClosedSessions})
                      </span>
                    </td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">
                      {player.matchesPlayed}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        variant={player.isReady ? 'ready' : 'not-ready'}
                        label={player.isReady ? 'Ready' : 'Not Ready'}
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {!player.userId && (
                          <button
                            type="button"
                            onClick={() => setAccountModalPlayer(player)}
                            className="px-2.5 py-1 rounded border border-outline text-secondary font-label text-label-md hover:bg-secondary-container"
                          >
                            Link Login
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(player)}
                          className="px-2.5 py-1 rounded border border-outline text-primary font-label text-label-md hover:bg-surface-container"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add / Edit Player Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPlayer ? 'Edit Player' : 'Add New Player'}
        subtitle="Player eligibility is calculated automatically from closed sessions and matches."
      >
        <form onSubmit={handleSavePlayer} className="space-y-4">
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Rahul Kumar"
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-label text-label-lg text-primary mb-1">Age</label>
              <input
                type="number"
                required
                min={5}
                max={60}
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md tabular-nums focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>
            <div>
              <label className="block font-label text-label-lg text-primary mb-1">Sport</label>
              <select
                value={playerSport}
                onChange={(e) => setPlayerSport(e.target.value)}
                className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              >
                <option value="Football">Football</option>
                <option value="Cricket">Cricket</option>
                <option value="Athletics">Athletics</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded border border-outline text-primary font-label text-label-lg hover:bg-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingPlayer ? 'Save Changes' : 'Add Player'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Link Login Account Modal */}
      <Modal
        open={Boolean(accountModalPlayer)}
        onClose={() => setAccountModalPlayer(null)}
        title="Create Player Login"
        subtitle={
          accountModalPlayer ? `Assign credentials for ${accountModalPlayer.fullName}` : undefined
        }
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">Email</label>
            <input
              type="email"
              required
              value={accountEmail}
              onChange={(e) => setAccountEmail(e.target.value)}
              placeholder="player@academy.com"
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={accountPassword}
              onChange={(e) => setAccountPassword(e.target.value)}
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>
          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setAccountModalPlayer(null)}
              className="px-4 py-2 rounded border border-outline text-primary font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingAccount}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg disabled:opacity-50"
            >
              {creatingAccount ? 'Creating...' : 'Create Account'}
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
