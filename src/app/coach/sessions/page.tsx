'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { CoachShell } from '@/components/layout/CoachShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Modal } from '@/components/ui/Modal';
import { Toast } from '@/components/ui/Toast';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate, toIsoDateInput } from '@/lib/utils';

interface SessionRow {
  _id: string;
  date: string;
  sport: string;
  status: 'Open' | 'Closed';
  presentCount: number;
  absentCount: number;
  rosterCount: number;
}

export default function CoachSessionsPage() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [sportFilter, setSportFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [date, setDate] = useState(toIsoDateInput(new Date()));
  const [sport, setSport] = useState('Football');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sportFilter !== 'All') params.set('sport', sportFilter);
      if (statusFilter !== 'All') params.set('status', statusFilter);
      const res = await fetch(`/api/sessions?${params.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load sessions.');
      setSessions(json.sessions);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Unable to load sessions.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [sportFilter, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, sport }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to create session.');
      setModalOpen(false);
      setToast({ message: 'Training session created.', type: 'success' });
      loadSessions();
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to create session.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <CoachShell pageTitle="Practice Sessions">
      {/* Top Controls */}
      <section className="bg-surface border border-outline rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={sportFilter}
            onChange={(e) => setSportFilter(e.target.value)}
            aria-label="Filter by sport"
            className="rounded border border-outline bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          >
            <option value="All">All Sports</option>
            <option value="Football">Football</option>
            <option value="Cricket">Cricket</option>
            <option value="Athletics">Athletics</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded border border-outline bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90"
        >
          <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
            add
          </span>
          <span>Create Session</span>
        </button>
      </section>

      {loading && <LoadingState rows={4} />}

      {!loading && sessions.length === 0 && (
        <EmptyState
          icon="calendar_month"
          title="No training sessions yet"
          description="Create a new Open session to begin marking attendance for your academy."
          action={
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg"
            >
              Create Session
            </button>
          }
        />
      )}

      {!loading && sessions.length > 0 && (
        <section className="bg-surface border border-outline rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container border-b border-outline">
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Date
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Sport
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Status
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase">
                    Attendance
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {sessions.map((s) => (
                  <tr key={s._id} className="hover:bg-surface-container-low">
                    <td className="px-4 py-3 font-title text-title-md text-primary tabular-nums">
                      {formatDate(s.date)}
                    </td>
                    <td className="px-4 py-3 font-body text-body-md">{s.sport}</td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        variant={s.status === 'Open' ? 'open' : 'closed'}
                        label={s.status === 'Open' ? 'Open' : 'Closed · Locked'}
                      />
                    </td>
                    <td className="px-4 py-3 font-body text-body-md tabular-nums">
                      {s.presentCount} Present · {s.absentCount} Absent{' '}
                      <span className="text-body-sm text-on-surface-variant">
                        (of {s.rosterCount})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/coach/attendance?sessionId=${s._id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline text-secondary font-label text-label-md hover:bg-secondary-container"
                      >
                        <span>{s.status === 'Open' ? 'Mark Attendance' : 'View Locked'}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Create Session Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Training Session"
        subtitle="Prevented from duplicating an existing session for the same date and sport."
      >
        <form onSubmit={handleCreateSession} className="space-y-4">
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">Session Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md tabular-nums focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            />
          </div>
          <div>
            <label className="block font-label text-label-lg text-primary mb-1">Sport</label>
            <select
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="w-full px-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
            >
              <option value="Football">Football</option>
              <option value="Cricket">Cricket</option>
              <option value="Athletics">Athletics</option>
            </select>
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
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg disabled:opacity-50"
            >
              {saving ? 'Creating...' : 'Create Session'}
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
