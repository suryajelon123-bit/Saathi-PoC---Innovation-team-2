import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Cloud,
  Download,
  FileSpreadsheet,
  HardDrive,
  LogIn,
  LogOut,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, hasMeasurementId } from '../firebase';
import {
  clearTelemetryQueue,
  flushOfflineTelemetry,
  getPendingTelemetryCount,
  getTelemetryQueue,
  subscribeCloudTelemetry,
  type TelemetryEvent,
} from '../utils/telemetry';
import { THEMES } from '../data';

export function TelemetryDashboard({ onExit }: { onExit: () => void }) {
  const [sourceMode, setSourceMode] = useState<'local' | 'cloud'>('local');
  const [localEvents, setLocalEvents] = useState<TelemetryEvent[]>(() => getTelemetryQueue());
  const [pendingCount, setPendingCount] = useState<number>(() => getPendingTelemetryCount());
  const [cloudEvents, setCloudEvents] = useState<TelemetryEvent[]>([]);
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [syncingPending, setSyncingPending] = useState<boolean>(false);
  const [eventFilter, setEventFilter] = useState<string>('all');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setCloudError(null);
      if (nextUser) {
        setSourceMode('cloud');
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (sourceMode !== 'cloud' || !user) return;
    setCloudError(null);
    const unsub = subscribeCloudTelemetry(
      (rows) => {
        setCloudEvents(rows);
      },
      (errMessage) => {
        setCloudError(errMessage);
      }
    );
    return () => unsub();
  }, [sourceMode, user]);

  const events = sourceMode === 'cloud' && user ? cloudEvents : localEvents;

  const stats = useMemo(() => {
    const counts: Record<string, number> = {};
    const themeTapCounts: Record<string, number> = {};
    const scopeCounts: Record<string, number> = { school: 0, block: 0, district: 0 };
    const walkthroughSteps: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    const sessions = new Set<string>();
    let firstTapSum = 0;
    let firstTapCount = 0;
    let hiCount = 0;
    let enCount = 0;
    let teacherCount = 0;
    let hmCount = 0;

    for (const ev of events) {
      counts[ev.event] = (counts[ev.event] || 0) + 1;
      sessions.add(ev.session_id);
      if (ev.language === 'hi') hiCount += 1;
      else enCount += 1;
      if (ev.persona === 'hm') hmCount += 1;
      else teacherCount += 1;

      if (ev.event === 'tile_tapped' && typeof ev.params.theme_id === 'string') {
        themeTapCounts[ev.params.theme_id] = (themeTapCounts[ev.params.theme_id] || 0) + 1;
      }
      if (ev.event === 'first_tile_tapped') {
        firstTapSum += Number(ev.params.time_to_first_tap_ms || 0);
        firstTapCount += 1;
      }
      if (ev.event === 'leaderboard_viewed' && typeof ev.params.scope === 'string') {
        const sc = ev.params.scope;
        if (sc === 'school' || sc === 'block' || sc === 'district') {
          scopeCounts[sc] += 1;
        }
      }
      if (ev.event === 'walkthrough_step_viewed' && typeof ev.params.step_number === 'number') {
        const sn = ev.params.step_number;
        if (sn === 1 || sn === 2 || sn === 3) {
          walkthroughSteps[sn] += 1;
        }
      }
    }

    const topThemes = Object.entries(themeTapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([themeId, count]) => ({
        themeId,
        label: THEMES.find((t) => t.id === themeId)?.title.en || themeId,
        count,
      }));

    const maxThemeCount = Math.max(1, ...topThemes.map((t) => t.count));

    const avgFirstTapMs = firstTapCount > 0 ? Math.round(firstTapSum / firstTapCount) : null;
    const planTaps = counts.tile_tapped || 0;
    const levelsSolved = counts.week_completed || 0;
    const solveRatePct = planTaps > 0 ? Math.min(100, Math.round((levelsSolved / planTaps) * 100)) : 0;

    return {
      counts,
      uniqueSessions: sessions.size,
      avgFirstTapMs,
      solveRatePct,
      hiCount,
      enCount,
      teacherCount,
      hmCount,
      topThemes,
      maxThemeCount,
      scopeCounts,
      walkthroughSteps,
    };
  }, [events]);

  const { counts } = stats;

  const funnel = [
    { label: 'Plan Tapped', count: counts.tile_tapped || 0 },
    { label: 'Level Opened', count: counts.week_opened || 0 },
    { label: 'Step Checked', count: counts.step_checked || 0 },
    { label: 'Level Solved', count: counts.week_completed || 0 },
    { label: 'Plan Done', count: counts.challenge_completed || 0 },
  ];
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count));

  const guideFunnel = [
    { label: 'Step 1 Views', count: stats.walkthroughSteps[1] },
    { label: 'Step 2 Views', count: stats.walkthroughSteps[2] },
    { label: 'Step 3 Views', count: stats.walkthroughSteps[3] },
    { label: 'Guide Completed', count: counts.walkthrough_completed || 0 },
    { label: 'Guide Skipped', count: counts.walkthrough_skipped || 0 },
  ];

  const voiceAndShare = [
    { label: 'Listen Tapped', count: counts.readaloud_tapped || 0 },
    { label: 'Voice Started', count: counts.voice_started || 0 },
    { label: 'Voice Shared', count: counts.voice_completed || 0 },
    { label: 'Ask Saathi', count: counts.ai_sheet_opened || 0 },
    { label: 'WhatsApp Shares', count: counts.win_shared_whatsapp || 0 },
  ];

  const leaderboardStats = [
    { label: 'School Views', count: stats.scopeCounts.school },
    { label: 'Block Views', count: stats.scopeCounts.block },
    { label: 'District Views', count: stats.scopeCounts.district },
    { label: 'Badges Viewed', count: counts.badge_viewed || 0 },
    { label: 'Lang Switches', count: counts.language_switched || 0 },
  ];

  const sortedCounts = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const eventNames = sortedCounts.map(([name]) => name);

  const filteredLog = useMemo(() => {
    const reversed = [...events].reverse();
    if (eventFilter === 'all') return reversed.slice(0, 80);
    return reversed.filter((ev) => ev.event === eventFilter).slice(0, 80);
  }, [events, eventFilter]);

  const handleRefreshLocal = () => {
    setLocalEvents(getTelemetryQueue());
    setPendingCount(getPendingTelemetryCount());
  };

  const handleSyncPending = async () => {
    setSyncingPending(true);
    try {
      await flushOfflineTelemetry();
    } finally {
      setPendingCount(getPendingTelemetryCount());
      setSyncingPending(false);
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setSourceMode('cloud');
    } catch (error) {
      setCloudError(error instanceof Error ? error.message : 'Sign-in cancelled');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCloudEvents([]);
    setSourceMode('local');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saathi-telemetry-${sourceMode}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['timestamp', 'event', 'session_id', 'language', 'persona', 'params'];
    const rows = events.map((ev) =>
      [
        escapeCsv(ev.timestamp),
        escapeCsv(ev.event),
        escapeCsv(ev.session_id),
        escapeCsv(ev.language),
        escapeCsv(ev.persona),
        escapeCsv(JSON.stringify(ev.params)),
      ].join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saathi-telemetry-${sourceMode}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalLang = Math.max(1, stats.enCount + stats.hiCount);
  const enPct = Math.round((stats.enCount / totalLang) * 100);
  const hiPct = 100 - enPct;

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#1E1B4B] p-4 pb-12 max-w-5xl mx-auto space-y-4">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[48px] px-3.5 rounded-xl bg-white border border-[#E6E3F3] font-bold text-sm inline-flex items-center gap-1.5 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Saathi</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[44px] px-3 rounded-xl bg-white text-[#1E1B4B] border border-[#E6E3F3] font-bold text-xs inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[44px] px-3 rounded-xl bg-[#F3EEFF] text-[#6D28D9] border border-[#DDD6FE] font-bold text-xs inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>

          {sourceMode === 'local' ? (
            <>
              <button
                type="button"
                onClick={handleRefreshLocal}
                className="min-h-[44px] px-3 rounded-xl bg-white border border-[#E6E3F3] text-[#1E1B4B] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  clearTelemetryQueue();
                  setLocalEvents([]);
                }}
                className="min-h-[44px] px-3 rounded-xl bg-[#FEE2E2] text-[#B91C1C] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear local</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Firebase Source Switcher & Team Admin Sign-In */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EDE9FE] rounded-xl">
            <button
              type="button"
              onClick={() => setSourceMode('local')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
                sourceMode === 'local' ? 'bg-white text-[#6D28D9] shadow-xs' : 'text-[#4B4766]'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>This Device ({localEvents.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('cloud')}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
                sourceMode === 'cloud' ? 'bg-white text-[#6D28D9] shadow-xs' : 'text-[#4B4766]'
              }`}
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Firebase Cloud ({cloudEvents.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pendingCount > 0 ? (
              <button
                type="button"
                disabled={syncingPending}
                onClick={handleSyncPending}
                className="min-h-[40px] px-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <UploadCloud className="w-4 h-4" />
                <span>
                  {syncingPending ? 'Syncing…' : `Sync ${pendingCount} offline`}
                </span>
              </button>
            ) : null}

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-1.5 rounded-lg">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] text-xs font-bold inline-flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleSignIn}
                className="min-h-[44px] px-4 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>{authLoading ? 'Signing in…' : 'Team Admin Sign-In (Google)'}</span>
              </button>
            )}
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-[#5B5775]">
          Firestore telemetry active · Firebase Analytics:{' '}
          {hasMeasurementId
            ? 'GA4 Measurement ID active'
            : 'Live Firestore event stream active (add measurementId in Firebase console for GA4 export)'}
        </p>

        {sourceMode === 'cloud' && !user ? (
          <p className="mt-2 text-xs font-semibold text-[#6D28D9] bg-[#F3EEFF] rounded-xl p-3">
            Teachers never see a login screen. Sign in above with an authorized team Google account
            to inspect live cross-device Firestore telemetry.
          </p>
        ) : null}

        {cloudError ? (
          <div className="mt-2 text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] rounded-xl p-3 overflow-x-auto">
            {cloudError}
          </div>
        ) : null}
      </div>

      {/* Product Usage KPI Overview */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-5 h-5 text-[#7C3AED]" />
          <div>
            <h1 className="text-lg font-extrabold leading-tight">
              Saathi Product Usage & Telemetry Dashboard
            </h1>
            <p className="text-xs text-[#5B5775]">
              Track teacher adoption, onboarding guide, voice recording, and level completion
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] p-3">
            <p className="text-xs font-bold text-[#6D28D9]">Active Sessions</p>
            <p className="text-2xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {stats.uniqueSessions}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
            <p className="text-xs font-bold text-[#5B5775]">Total Tracked Events</p>
            <p className="text-2xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {events.length}
            </p>
          </div>
          <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3">
            <p className="text-xs font-bold text-[#166534]">Levels Solved / Plan Taps</p>
            <p className="text-2xl font-black text-[#15803D] tabular-nums mt-0.5">
              {stats.solveRatePct}%
            </p>
          </div>
          <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-3">
            <p className="text-xs font-bold text-[#9A3412]">Avg Time to First Tap</p>
            <p className="text-2xl font-black text-[#EA580C] tabular-nums mt-0.5">
              {stats.avgFirstTapMs !== null ? `${(stats.avgFirstTapMs / 1000).toFixed(1)}s` : '—'}
            </p>
          </div>
        </div>

        {/* Language & Role Split Bars */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#F1EEF9]">
          <div>
            <div className="flex justify-between text-xs font-bold mb-1 tabular-nums">
              <span>English: {stats.enCount} ({enPct}%)</span>
              <span>Hindi: {stats.hiCount} ({hiPct}%)</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#FDE68A] overflow-hidden">
              <div
                className="h-full bg-[#7C3AED] transition-all"
                style={{ width: `${enPct}%` }}
              />
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-bold bg-[#F8F7FC] border border-[#E6E3F3] rounded-xl px-3 py-2 tabular-nums">
            <span className="text-[#5B5775]">Role Filter Usage:</span>
            <span>
              Teachers {stats.teacherCount} · Headmasters {stats.hmCount}
            </span>
          </div>
        </div>
      </div>

      {/* Onboarding 3-Step User Guide Usage */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wide text-[#7C3AED] mb-2.5">
          3-Step User Guide Usage
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {guideFunnel.map((item) => (
            <div key={item.label} className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
              <p className="text-xs font-semibold text-[#5B5775]">{item.label}</p>
              <p className="text-xl font-black text-[#1E1B4B] tabular-nums">{item.count}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Core Plans & Levels Funnel */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <h2 className="text-xs font-bold uppercase tracking-wide text-[#7C3AED] mb-3">
          Plans & Levels Product Funnel
        </h2>
        <div className="space-y-2.5">
          {funnel.map((step) => {
            const pct = Math.round((step.count / maxFunnel) * 100);
            return (
              <div key={step.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                  <span className="text-[#1E1B4B]">{step.label}</span>
                  <span className="text-[#7C3AED]">{step.count}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EDE9FE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7C3AED] transition-all"
                    style={{ width: `${Math.max(step.count > 0 ? 6 : 0, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice, Ask Saathi & Leaderboard Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#16A34A] mb-2.5">
            Voice, Ask Saathi & WhatsApp Share
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {voiceAndShare.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-3"
              >
                <p className="text-xs font-semibold text-[#166534]">{metric.label}</p>
                <p className="text-xl font-black text-[#15803D] tabular-nums">{metric.count}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#D97706] mb-2.5">
            Leaderboard & Language Engagement
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {leaderboardStats.map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3"
              >
                <p className="text-xs font-semibold text-[#92400E]">{metric.label}</p>
                <p className="text-xl font-black text-[#B45309] tabular-nums">{metric.count}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Most Tapped Plans */}
      {stats.topThemes.length > 0 ? (
        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-sm font-extrabold mb-3">Most Tapped Plans</h2>
          <div className="space-y-2.5">
            {stats.topThemes.map((item) => {
              const barPct = Math.round((item.count / stats.maxThemeCount) * 100);
              return (
                <div key={item.themeId} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-bold text-[#1E1B4B] truncate">{item.label}</span>
                    <span className="font-black text-[#7C3AED] tabular-nums shrink-0">
                      {item.count} taps
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F3EEFF] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7C3AED]"
                      style={{ width: `${Math.max(8, barPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* All Event Counts */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <h2 className="text-sm font-extrabold mb-3">All Tracked Event Counts</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {sortedCounts.length === 0 ? (
            <p className="col-span-full text-sm text-[#5B5775]">No events recorded yet.</p>
          ) : (
            sortedCounts.map(([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => setEventFilter((prev) => (prev === name ? 'all' : name))}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  eventFilter === name
                    ? 'bg-[#F3EEFF] border-[#7C3AED]'
                    : 'bg-[#F8F7FC] border-[#E6E3F3] hover:border-[#C4B5FD]'
                }`}
              >
                <p className="text-xs font-semibold text-[#5B5775] truncate">{name}</p>
                <p className="text-xl font-black text-[#1E1B4B] tabular-nums">{count}</p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Filterable Recent Event Log */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-extrabold">Recent Event Log</h2>
          <select
            aria-label="Filter events by type"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] text-xs font-bold text-[#1E1B4B]"
          >
            <option value="all">All events ({events.length})</option>
            {eventNames.map((name) => (
              <option key={name} value={name}>
                {name} ({counts[name]})
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2 max-h-[380px] overflow-y-auto">
          {filteredLog.length === 0 ? (
            <p className="text-xs text-[#5B5775]">No matching events yet.</p>
          ) : (
            filteredLog.map((ev) => (
              <div
                key={ev.id}
                className="text-xs bg-[#F8F7FC] border border-[#E6E3F3] rounded-xl p-2.5 flex flex-col gap-0.5"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-[#6D28D9]">{ev.event}</span>
                  <span className="text-[#5B5775] tabular-nums">
                    {ev.persona} · {ev.language} · {new Date(ev.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <pre className="text-[11px] text-[#4B4766] overflow-x-auto">
                  {JSON.stringify(ev.params)}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
