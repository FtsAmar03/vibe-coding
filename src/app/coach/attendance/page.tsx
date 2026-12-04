'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CoachShell } from '@/components/layout/CoachShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Toast } from '@/components/ui/Toast';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';

interface SessionOption {
  _id: string;
  date: string;
  sport: string;
  status: 'Open' | 'Closed';
}

interface RosterItem {
  playerId: string;
  fullName: string;
  age: number;
  sport: string;
  status: 'Present' | 'Absent' | null;
}

function AttendanceContent() {
  const searchParams = useSearchParams();
  const initialSessionId = searchParams.get('sessionId') ?? '';

  const [sessions, setSessions] = useState<SessionOption[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId);
  const [activeSession, setActiveSession] = useState<SessionOption | null>(null);
  const [roster, setRoster] = useState<RosterItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [closing, setClosing] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadSessions = useCallback(async () => {
    const res = await fetch('/api/sessions');
    const json = await res.json();
    if (res.ok && json.sessions) {
      setSessions(json.sessions);
      if (!selectedSessionId && json.sessions.length > 0) {
        setSelectedSessionId(json.sessions[0]._id);
      }
    }
  }, [selectedSessionId]);

  const loadSessionDetail = useCallback(async (sessionId: string) => {
    if (!sessionId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to load session.');
      setActiveSession(json.session);
      setRoster(json.roster);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Unable to load session.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  useEffect(() => {
    loadSessionDetail(selectedSessionId);
  }, [selectedSessionId, loadSessionDetail]);

  function markPlayer(playerId: string, status: 'Present' | 'Absent') {
    if (activeSession?.status === 'Closed') return;
    setRoster((prev) =>
      prev.map((item) => (item.playerId === playerId ? { ...item, status } : item))
    );
  }

  function markAllPresent() {
    if (activeSession?.status === 'Closed') return;
    setRoster((prev) => prev.map((item) => ({ ...item, status: 'Present' })));
  }

  async function handleSaveAttendance() {
    if (!activeSession) return;
    const marked = roster.filter((r) => r.status !== null);
    if (marked.length === 0) {
      setToast({ message: 'Mark at least one player Present or Absent first.', type: 'error' });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: activeSession._id,
          records: marked.map((m) => ({ playerId: m.playerId, status: m.status })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to save attendance.');
      setToast({ message: `Saved attendance for ${json.savedCount} players.`, type: 'success' });
      loadSessionDetail(activeSession._id);
    } catch (err) {
      setToast({
        message: err instanceof Error ? err.message : 'Failed to save attendance.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleCloseSession() {
    if (!activeSession) return;
    setClosing(true);
    try {
      const res = await fetch(`/api/sessions/${activeSession._id}/close`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Cannot close session.');
      setConfirmCloseOpen(false);
      setToast({ message: 'Session closed and attendance locked.', type: 'success' });
      loadSessionDetail(activeSession._id);
      loadSessions();
    } catch (err) {
      setConfirmCloseOpen(false);
      setToast({
        message: err instanceof Error ? err.message : 'Cannot close session.',
        type: 'error',
      });
    } finally {
      setClosing(false);
    }
  }

  const isClosed = activeSession?.status === 'Closed';
  const filteredRoster = roster.filter((r) =>
    r.fullName.toLowerCase().includes(search.trim().toLowerCase())
  );
  const presentCount = roster.filter((r) => r.status === 'Present').length;
  const absentCount = roster.filter((r) => r.status === 'Absent').length;
  const unmarkedCount = roster.filter((r) => r.status === null).length;

  return (
    <CoachShell pageTitle="Attendance Management">
      {/* Locked Session Banner */}
      {isClosed && (
        <div className="bg-error-container border border-error/30 rounded-lg px-5 py-4 flex items-center gap-3 text-on-error-container">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            lock
          </span>
          <div>
            <p className="font-title text-title-md">Session Closed &amp; Locked</p>
            <p className="font-body text-body-sm">
              Attendance records for this session are finalized and cannot be modified.
            </p>
          </div>
        </div>
      )}

      {/* Session Selector & Summary */}
      <section className="bg-surface border border-outline rounded-lg p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label htmlFor="session-select" className="font-label text-label-lg text-primary">
            Session:
          </label>
          <select
            id="session-select"
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="rounded border border-outline bg-surface px-3 py-2 text-body-md text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          >
            {sessions.length === 0 && <option value="">No sessions available</option>}
            {sessions.map((s) => (
              <option key={s._id} value={s._id}>
                {formatDate(s.date)} · {s.sport} ({s.status})
              </option>
            ))}
          </select>
          {activeSession && (
            <StatusBadge
              variant={isClosed ? 'closed' : 'open'}
              label={isClosed ? 'Closed · Locked' : 'Open'}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 font-body text-body-sm text-on-surface-variant tabular-nums">
          <span>Present: {presentCount}</span>
          <span>Absent: {absentCount}</span>
          <span>Unmarked: {unmarkedCount}</span>
        </div>
      </section>

      {loading && <LoadingState rows={5} />}

      {!loading && !activeSession && (
        <EmptyState
          icon="fact_check"
          title="No session selected"
          description="Create a training session first to mark attendance for its sport roster."
        />
      )}

      {!loading && activeSession && (
        <>
          {/* Controls */}
          <section className="bg-surface border border-outline rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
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
                placeholder="Search roster..."
                className="w-full pl-9 pr-3 py-2 rounded border border-outline bg-surface text-body-md focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
              />
            </div>

            {!isClosed && (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={markAllPresent}
                  className="px-3.5 py-2 rounded border border-outline bg-surface text-primary font-label text-label-lg hover:bg-surface-container"
                >
                  Mark All Present
                </button>
                <button
                  type="button"
                  onClick={handleSaveAttendance}
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label text-label-lg hover:bg-secondary/90 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Attendance'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCloseOpen(true)}
                  className="px-4 py-2 rounded-lg bg-primary text-on-primary font-label text-label-lg hover:bg-navy-800"
                >
                  Close Session
                </button>
              </div>
            )}
          </section>

          {/* Attendance Table */}
          {filteredRoster.length === 0 ? (
            <EmptyState
              icon="groups"
              title="No matching players"
              description={`No ${activeSession.sport} players match your search.`}
            />
          ) : (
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
                        Current Status
                      </th>
                      <th className="px-4 py-3 font-label text-label-md text-on-surface-variant uppercase text-right">
                        Mark Attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {filteredRoster.map((item) => (
                      <tr key={item.playerId} className="hover:bg-surface-container-low">
                        <td className="px-4 py-3 font-title text-title-md text-primary">
                          {item.fullName}
                        </td>
                        <td className="px-4 py-3 font-body text-body-md tabular-nums">
                          {item.age}
                        </td>
                        <td className="px-4 py-3">
                          {item.status === 'Present' ? (
                            <StatusBadge variant="present" label="Present" />
                          ) : item.status === 'Absent' ? (
                            <StatusBadge variant="absent" label="Absent" />
                          ) : (
                            <StatusBadge variant="not-ready" label="Unmarked" />
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isClosed}
                              onClick={() => markPlayer(item.playerId, 'Present')}
                              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change disabled:opacity-50 ${
                                item.status === 'Present'
                                  ? 'bg-success text-on-error'
                                  : 'border border-outline bg-surface text-primary hover:bg-success-container'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              disabled={isClosed}
                              onClick={() => markPlayer(item.playerId, 'Absent')}
                              className={`px-3 py-1.5 rounded font-label text-label-md transition-colors duration-state-change disabled:opacity-50 ${
                                item.status === 'Absent'
                                  ? 'bg-error text-on-error'
                                  : 'border border-outline bg-surface text-primary hover:bg-error-container'
                              }`}
                            >
                              Absent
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
        </>
      )}

      <ConfirmDialog
        open={confirmCloseOpen}
        onClose={() => setConfirmCloseOpen(false)}
        onConfirm={handleCloseSession}
        loading={closing}
        title="Close & Lock Training Session?"
        description="Once closed, attendance records become permanently locked. All players in this sport must have a saved Present or Absent status first."
        confirmLabel="Close Session"
      />

      {toast && (
        <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
      )}
    </CoachShell>
  );
}

export default function CoachAttendancePage() {
  return (
    <Suspense fallback={<CoachShell pageTitle="Attendance Management"><LoadingState rows={5} /></CoachShell>}>
      <AttendanceContent />
    </Suspense>
  );
}
