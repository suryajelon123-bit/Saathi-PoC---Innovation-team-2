import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Flame,
  Link2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  Share2,
  ShieldAlert,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, checkIsTeamAdmin, googleProvider, hasMeasurementId } from '../firebase';
import {
  createSessionInstance,
  deleteSessionInstance,
  flushOfflineTelemetry,
  getPendingTelemetryCount,
  resetCloudTelemetry,
  subscribeCloudTelemetry,
  subscribeInstanceTelemetry,
  subscribeSessionInstances,
  type SessionInstance,
  type TelemetryEvent,
} from '../utils/telemetry';
import { THEMES, type Lang } from '../data';
import { ScreenSnapshotPreview } from './ScreenSnapshotPreview';

interface ScreenMeta {
  id: string;
  label: string;
  zones: { label: string; top: number; height: number }[];
}

const SCREENS: ScreenMeta[] = [
  {
    id: 'all',
    label: 'All Screens',
    zones: [
      { label: 'Top Header · Logo · XP · Lang', top: 0, height: 10 },
      { label: 'Primary Content Area', top: 10, height: 78 },
      { label: 'Bottom Nav (Plans · Speak · Wins)', top: 88, height: 12 },
    ],
  },
  {
    id: 'plans_home',
    label: 'Plans Home',
    zones: [
      { label: 'Header · XP · Guide · Lang', top: 0, height: 10 },
      { label: 'Title · Read Aloud · Role Filter', top: 10, height: 15 },
      { label: 'Hero & Major Plan Tiles', top: 25, height: 35 },
      { label: 'Remaining Action Plan Tiles', top: 60, height: 28 },
      { label: 'Bottom Nav (Plans · Speak · Wins)', top: 88, height: 12 },
    ],
  },
  {
    id: 'plan_levels',
    label: '4-Level Path',
    zones: [
      { label: 'Header + Back to All Plans', top: 0, height: 16 },
      { label: 'Plan Banner & Why This Matters', top: 16, height: 16 },
      { label: '4-Level Winding Nodes', top: 32, height: 28 },
      { label: 'Level Micro-Steps & I Solved This', top: 60, height: 28 },
      { label: 'Bottom Nav', top: 88, height: 12 },
    ],
  },
  {
    id: 'level_detail',
    label: 'Level Card',
    zones: [
      { label: 'Back + Level Progress Bar', top: 0, height: 16 },
      { label: 'Level Action & Tip', top: 16, height: 28 },
      { label: '3 Micro-Steps Checklist', top: 44, height: 26 },
      { label: 'Ask Saathi + I Solved This', top: 70, height: 18 },
      { label: 'Bottom Nav', top: 88, height: 12 },
    ],
  },
  {
    id: 'speak',
    label: 'Speak & Mic',
    zones: [
      { label: 'Header + Need Help / Solved Toggle', top: 0, height: 22 },
      { label: 'Plan Picker Chips', top: 22, height: 15 },
      { label: 'Quick Voice Starters', top: 37, height: 18 },
      { label: 'Unified Chat + Mic + Send (+25 XP)', top: 55, height: 33 },
      { label: 'Bottom Nav', top: 88, height: 12 },
    ],
  },
  {
    id: 'wins_leaderboard',
    label: 'Leaderboard',
    zones: [
      { label: 'Header + Leaderboard/Stories Switch', top: 0, height: 20 },
      { label: 'XP Level & Progress Card', top: 20, height: 26 },
      { label: 'School / Block / District & Podium', top: 46, height: 26 },
      { label: 'Rank Rows & Badges', top: 72, height: 16 },
      { label: 'Bottom Nav', top: 88, height: 12 },
    ],
  },
  {
    id: 'wins_stories',
    label: 'Stories Feed',
    zones: [
      { label: 'Header + Segment Switcher', top: 0, height: 20 },
      { label: 'Story Card 1 + Clap + Listen', top: 20, height: 34 },
      { label: 'Story Card 2 + Clap + Listen', top: 54, height: 34 },
      { label: 'Bottom Nav', top: 88, height: 12 },
    ],
  },
  {
    id: 'walkthrough',
    label: '3-Step Guide',
    zones: [
      { label: 'Top Language Switcher + Progress', top: 10, height: 18 },
      { label: 'Visual Mini-Preview Card', top: 28, height: 36 },
      { label: 'Next / Skip / Start CTA', top: 64, height: 22 },
    ],
  },
  {
    id: 'win_modal',
    label: 'Win Modal',
    zones: [
      { label: 'Mascot & Celebration Message', top: 15, height: 32 },
      { label: 'XP Progress Summary', top: 47, height: 18 },
      { label: 'WhatsApp Share + Next Level CTA', top: 65, height: 22 },
    ],
  },
  {
    id: 'ask_saathi',
    label: 'Ask Saathi',
    zones: [
      { label: 'Dimmed Backdrop', top: 0, height: 32 },
      { label: 'Quick Question Prompts', top: 32, height: 34 },
      { label: 'Instant Guidance + Voice Reply', top: 66, height: 34 },
    ],
  },
];

function safeDateMs(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function getUserShareUrl(instanceId: string, defaultLang: Lang): string {
  if (typeof window === 'undefined') {
    return `https://saathi.app/?s=${encodeURIComponent(instanceId)}&l=${defaultLang}`;
  }
  const origin = window.location.origin || 'https://saathi.app';
  const pathname = window.location.pathname || '/';
  return `${origin}${pathname}?s=${encodeURIComponent(instanceId)}&l=${defaultLang}`;
}

export function TelemetryDashboard({ onExit }: { onExit: () => void }) {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [cloudEvents, setCloudEvents] = useState<TelemetryEvent[]>([]);
  const [instanceEvents, setInstanceEvents] = useState<TelemetryEvent[] | null>(null);
  const [instances, setInstances] = useState<SessionInstance[]>([]);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [pendingCount, setPendingCount] = useState<number>(() => getPendingTelemetryCount());
  const [syncingPending, setSyncingPending] = useState<boolean>(false);

  // Filters & interactive controls
  const [instanceFilter, setInstanceFilter] = useState<string>('all');
  const [selectedScreen, setSelectedScreen] = useState<string>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Create session instance form
  const [newInstanceName, setNewInstanceName] = useState('');
  const [newInstanceLang, setNewInstanceLang] = useState<Lang>('en');
  const [newInstanceNotes, setNewInstanceNotes] = useState('');
  const [creatingInstance, setCreatingInstance] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteInstanceId, setConfirmDeleteInstanceId] = useState<string | null>(null);
  const [deletingInstanceId, setDeletingInstanceId] = useState<string | null>(null);

  // Reset confirmation state
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  // Live 15s pulse clock for "Active in last 5m" & velocity metrics
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, []);

  // Auth & strict Admin check
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setCloudError(null);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      void checkIsTeamAdmin(nextUser).then((ok) => {
        if (!active) return;
        setIsAdmin(ok);
        setAuthReady(true);
      });
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Live Real-Time Firestore listeners (ONLY attached when verified Admin)
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    setCloudError(null);

    const unsubEvents = subscribeCloudTelemetry(
      (rows) => {
        setCloudEvents(rows);
        setNowMs(Date.now());
      },
      (errMsg) => setCloudError(errMsg)
    );

    const unsubInstances = subscribeSessionInstances(
      (rows) => setInstances(rows),
      (errMsg) => setCloudError(errMsg)
    );

    return () => {
      unsubEvents();
      unsubInstances();
    };
  }, [authReady, user, isAdmin]);

  // Dedicated real-time query for the selected created session instance
  useEffect(() => {
    if (!authReady || !user || !isAdmin || instanceFilter === 'all') {
      setInstanceEvents(null);
      return;
    }
    const unsub = subscribeInstanceTelemetry(
      instanceFilter,
      (rows) => {
        setInstanceEvents(rows);
        setNowMs(Date.now());
      },
      (errMsg) => setCloudError(errMsg)
    );
    return () => unsub();
  }, [authReady, user, isAdmin, instanceFilter]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setCloudError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setCloudError(error instanceof Error ? error.message : 'Sign-in cancelled');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setCloudEvents([]);
    setInstanceEvents(null);
    setInstances([]);
    setIsAdmin(false);
  };

  // Filtered events by active Session Instance (uses dedicated live instance stream when selected)
  const events = useMemo(() => {
    if (instanceFilter === 'all') return cloudEvents;
    if (instanceEvents !== null) return instanceEvents;
    return cloudEvents.filter((ev) => (ev.instance_id || 'default') === instanceFilter);
  }, [cloudEvents, instanceEvents, instanceFilter]);

  // Per-instance quick rollup (across all live cloud events)
  const instanceRollup = useMemo(() => {
    const map: Record<
      string,
      { sessions: Set<string>; events: number; solved: number; voice: number; lastTs: number }
    > = {};
    for (const ev of cloudEvents) {
      const iid = ev.instance_id || 'default';
      if (!map[iid]) {
        map[iid] = { sessions: new Set(), events: 0, solved: 0, voice: 0, lastTs: 0 };
      }
      const bucket = map[iid];
      bucket.sessions.add(ev.session_id);
      bucket.events += 1;
      if (ev.event === 'week_completed') bucket.solved += 1;
      if (ev.event === 'voice_completed') bucket.voice += 1;
      const ts = safeDateMs(ev.timestamp);
      if (ts > bucket.lastTs) bucket.lastTs = ts;
    }
    return map;
  }, [cloudEvents]);

  // Comprehensive PM Telemetry Computation
  const pm = useMemo(() => {
    const counts: Record<string, number> = {};
    const themeTapCounts: Record<string, number> = {};
    const scopeCounts: Record<string, number> = { school: 0, block: 0, district: 0 };
    const walkthroughSteps: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    const sessions = new Set<string>();
    const activeSessions5m = new Set<string>();
    const activatedSessions = new Set<string>();
    const voiceSessions = new Set<string>();
    const solvedSessions = new Set<string>();

    const firstTapTimes: number[] = [];
    let hiCount = 0;
    let enCount = 0;
    let teacherCount = 0;
    let hmCount = 0;
    let totalXpAwarded = 0;
    let voiceSolutionCount = 0;
    let eventsLast5m = 0;

    // Screen-level analytics & heatmap points
    const screenViews: Record<string, number> = {};
    const screenDwellSum: Record<string, number> = {};
    const screenDwellCount: Record<string, number> = {};
    const screenAskSaathi: Record<string, number> = {};
    const screenTts: Record<string, number> = {};
    const tapPointsByScreen: Record<
      string,
      { x: number; y: number; elementId: string; ts: number }[]
    > = {};
    const elementCountsByScreen: Record<string, Record<string, number>> = {};

    const fiveMinAgo = nowMs - 5 * 60 * 1000;

    for (const ev of events) {
      counts[ev.event] = (counts[ev.event] || 0) + 1;
      sessions.add(ev.session_id);

      const evMs = safeDateMs(ev.timestamp);
      if (evMs >= fiveMinAgo) {
        activeSessions5m.add(ev.session_id);
        eventsLast5m += 1;
      }

      if (ev.language === 'hi') hiCount += 1;
      else enCount += 1;

      if (ev.persona === 'hm') hmCount += 1;
      else teacherCount += 1;

      if (ev.event === 'tile_tapped' || ev.event === 'voice_started' || ev.event === 'voice_completed') {
        activatedSessions.add(ev.session_id);
      }
      if (ev.event === 'voice_started' || ev.event === 'voice_completed') {
        voiceSessions.add(ev.session_id);
      }
      if (ev.event === 'week_completed') {
        solvedSessions.add(ev.session_id);
        totalXpAwarded += 50;
      }
      if (ev.event === 'step_checked') {
        totalXpAwarded += Number(ev.params.xp_awarded || 5);
      }
      if (ev.event === 'voice_completed') {
        totalXpAwarded += 25;
        if (ev.params.mode === 'solution') voiceSolutionCount += 1;
      }

      if (ev.event === 'tile_tapped' && typeof ev.params.theme_id === 'string') {
        themeTapCounts[ev.params.theme_id] = (themeTapCounts[ev.params.theme_id] || 0) + 1;
      }
      if (ev.event === 'first_tile_tapped') {
        const ms = Number(ev.params.time_to_first_tap_ms || 0);
        if (Number.isFinite(ms) && ms >= 0) firstTapTimes.push(ms);
      }
      if (ev.event === 'leaderboard_viewed' && typeof ev.params.scope === 'string') {
        const sc = ev.params.scope;
        if (sc === 'school' || sc === 'block' || sc === 'district') {
          scopeCounts[sc] += 1;
        }
      }
      if (ev.event === 'walkthrough_step_viewed' && typeof ev.params.step_number === 'number') {
        const sn = ev.params.step_number;
        if (sn === 1 || sn === 2 || sn === 3) walkthroughSteps[sn] += 1;
      }

      // Screen views, dwell, friction & heatmaps
      const scr = typeof ev.params.screen === 'string' ? ev.params.screen : undefined;
      if (ev.event === 'screen_viewed' && scr) {
        screenViews[scr] = (screenViews[scr] || 0) + 1;
      }
      if (ev.event === 'screen_dwell' && scr) {
        const sec = Number(ev.params.duration_sec || 0);
        if (Number.isFinite(sec) && sec > 0) {
          screenDwellSum[scr] = (screenDwellSum[scr] || 0) + sec;
          screenDwellCount[scr] = (screenDwellCount[scr] || 0) + 1;
        }
      }
      if (ev.event === 'ai_sheet_opened') {
        const key = ev.params.week ? 'level_detail' : 'plan_levels';
        screenAskSaathi[key] = (screenAskSaathi[key] || 0) + 1;
      }
      if (ev.event === 'readaloud_tapped' && scr) {
        screenTts[scr] = (screenTts[scr] || 0) + 1;
      }
      if (
        ev.event === 'screen_tap' &&
        scr &&
        typeof ev.params.x_pct === 'number' &&
        typeof ev.params.y_pct === 'number'
      ) {
        const elementId =
          typeof ev.params.element_id === 'string' ? ev.params.element_id : 'tap';
        if (!tapPointsByScreen[scr]) tapPointsByScreen[scr] = [];
        tapPointsByScreen[scr].push({
          x: ev.params.x_pct,
          y: ev.params.y_pct,
          elementId,
          ts: evMs,
        });
        if (!elementCountsByScreen[scr]) elementCountsByScreen[scr] = {};
        elementCountsByScreen[scr][elementId] = (elementCountsByScreen[scr][elementId] || 0) + 1;
      }
    }

    const totalSessions = sessions.size;
    const activationRate =
      totalSessions > 0 ? Math.round((activatedSessions.size / totalSessions) * 100) : 0;
    const voiceAdoptionRate =
      totalSessions > 0 ? Math.round((voiceSessions.size / totalSessions) * 100) : 0;
    const voiceStarted = counts.voice_started || 0;
    const voiceCompleted = counts.voice_completed || 0;
    const micCompletionRate =
      voiceStarted > 0 ? Math.min(100, Math.round((voiceCompleted / voiceStarted) * 100)) : 0;

    const levelsOpened = counts.week_opened || 0;
    const levelsSolved = counts.week_completed || 0;
    const taskCompletionRate =
      levelsOpened > 0 ? Math.min(100, Math.round((levelsSolved / levelsOpened) * 100)) : 0;

    const northStarActions = levelsSolved + voiceSolutionCount;
    const whatsappShares = counts.win_shared_whatsapp || 0;
    const viralShareRate =
      northStarActions > 0 ? Math.min(100, Math.round((whatsappShares / northStarActions) * 100)) : 0;

    const sortedTtfa = [...firstTapTimes].sort((a, b) => a - b);
    const avgTtfaMs =
      sortedTtfa.length > 0
        ? Math.round(sortedTtfa.reduce((a, b) => a + b, 0) / sortedTtfa.length)
        : null;
    const p50TtfaMs =
      sortedTtfa.length > 0 ? sortedTtfa[Math.floor(sortedTtfa.length / 2)] : null;

    const topThemes = Object.entries(themeTapCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([themeId, count]) => ({
        themeId,
        label: THEMES.find((t) => t.id === themeId)?.title.en || themeId,
        count,
      }));
    const maxThemeCount = Math.max(1, ...topThemes.map((t) => t.count));

    const guideStarted = walkthroughSteps[1] || 0;
    const guideCompleted = counts.walkthrough_completed || 0;
    const guideCompletionRate =
      guideStarted > 0 ? Math.min(100, Math.round((guideCompleted / guideStarted) * 100)) : 0;

    const lastEventIso = events.length > 0 ? events[events.length - 1].timestamp : null;

    return {
      counts,
      totalSessions,
      activeSessions5m: activeSessions5m.size,
      eventsLast5m,
      eventsPerMin: Number((eventsLast5m / 5).toFixed(1)),
      northStarActions,
      activationRate,
      taskCompletionRate,
      voiceAdoptionRate,
      micCompletionRate,
      viralShareRate,
      avgTtfaMs,
      p50TtfaMs,
      totalXpAwarded,
      solvedSessions: solvedSessions.size,
      hiCount,
      enCount,
      teacherCount,
      hmCount,
      topThemes,
      maxThemeCount,
      scopeCounts,
      walkthroughSteps,
      guideCompletionRate,
      screenViews,
      screenDwellSum,
      screenDwellCount,
      screenAskSaathi,
      screenTts,
      tapPointsByScreen,
      elementCountsByScreen,
      lastEventIso,
    };
  }, [events, nowMs]);

  // Active screen heatmap points & top hotspots
  const heatmapData = useMemo(() => {
    const allScreenKeys = SCREENS.filter((s) => s.id !== 'all').map((s) => s.id);
    const points =
      selectedScreen === 'all'
        ? allScreenKeys.flatMap((k) => pm.tapPointsByScreen[k] || [])
        : pm.tapPointsByScreen[selectedScreen] || [];

    const elementTotals: Record<string, number> = {};
    const targetScreens = selectedScreen === 'all' ? allScreenKeys : [selectedScreen];
    for (const scr of targetScreens) {
      const map = pm.elementCountsByScreen[scr] || {};
      for (const [el, c] of Object.entries(map)) {
        elementTotals[el] = (elementTotals[el] || 0) + c;
      }
    }

    const topElements = Object.entries(elementTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([elementId, count]) => ({
        elementId,
        count,
        pct: points.length > 0 ? Math.round((count / points.length) * 100) : 0,
      }));

    // Cluster taps into 10x10 spatial grid for crisp numbered hotspot pins
    const cellMap: Record<string, { xSum: number; ySum: number; count: number }> = {};
    for (const pt of points) {
      const gx = Math.min(9, Math.floor(pt.x / 10));
      const gy = Math.min(9, Math.floor(pt.y / 10));
      const key = `${gx}_${gy}`;
      if (!cellMap[key]) cellMap[key] = { xSum: 0, ySum: 0, count: 0 };
      cellMap[key].xSum += pt.x;
      cellMap[key].ySum += pt.y;
      cellMap[key].count += 1;
    }
    const clusters = Object.values(cellMap)
      .map((c) => ({
        x: Math.round(c.xSum / c.count),
        y: Math.round(c.ySum / c.count),
        count: c.count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 12);

    const maxCluster = Math.max(1, ...clusters.map((c) => c.count));

    const views =
      selectedScreen === 'all'
        ? Object.values(pm.screenViews).reduce((a, b) => a + b, 0)
        : pm.screenViews[selectedScreen] || 0;
    const dwellSum =
      selectedScreen === 'all'
        ? Object.values(pm.screenDwellSum).reduce((a, b) => a + b, 0)
        : pm.screenDwellSum[selectedScreen] || 0;
    const dwellCnt =
      selectedScreen === 'all'
        ? Object.values(pm.screenDwellCount).reduce((a, b) => a + b, 0)
        : pm.screenDwellCount[selectedScreen] || 0;
    const avgDwellSec = dwellCnt > 0 ? Math.round(dwellSum / dwellCnt) : 0;

    return {
      points: points.slice(-200),
      totalTaps: points.length,
      topElements,
      clusters,
      maxCluster,
      views,
      avgDwellSec,
    };
  }, [pm, selectedScreen]);

  const { counts } = pm;

  // AARRR Funnel with conversion rates
  const aarrrFunnel = [
    { label: 'Sessions Started', count: pm.totalSessions },
    { label: 'Plan Card Tapped', count: counts.tile_tapped || 0 },
    { label: 'Level Opened', count: counts.week_opened || 0 },
    { label: 'Micro-Step Checked', count: counts.step_checked || 0 },
    { label: 'Level Solved (+50 ⭐)', count: counts.week_completed || 0 },
    { label: '4-Level Plan Mastered', count: counts.challenge_completed || 0 },
  ];
  const maxFunnel = Math.max(1, ...aarrrFunnel.map((f) => f.count));

  const guideFunnel = [
    { label: 'Step 1 Views', count: pm.walkthroughSteps[1] },
    { label: 'Step 2 Views', count: pm.walkthroughSteps[2] },
    { label: 'Step 3 Views', count: pm.walkthroughSteps[3] },
    { label: 'Guide Completed', count: counts.walkthrough_completed || 0 },
    { label: 'Guide Skipped', count: counts.walkthrough_skipped || 0 },
  ];

  const voiceAndShare = [
    { label: 'Listen Tapped', count: counts.readaloud_tapped || 0 },
    { label: 'Mic Started', count: counts.voice_started || 0 },
    { label: 'Speak Sent', count: counts.voice_completed || 0 },
    { label: 'Ask Saathi', count: counts.ai_sheet_opened || 0 },
    { label: 'WhatsApp Shares', count: counts.win_shared_whatsapp || 0 },
    { label: 'Feed Claps', count: counts.feed_clap || 0 },
  ];

  const leaderboardStats = [
    { label: 'School Views', count: pm.scopeCounts.school },
    { label: 'Block Views', count: pm.scopeCounts.block },
    { label: 'District Views', count: pm.scopeCounts.district },
    { label: 'Badges Viewed', count: counts.badge_viewed || 0 },
    { label: 'Lang Switches', count: counts.language_switched || 0 },
    { label: 'Total XP Awarded', count: pm.totalXpAwarded },
  ];

  const sortedCounts = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const eventNames = sortedCounts.map(([name]) => name);

  const filteredLog = useMemo(() => {
    const reversed = [...events].reverse();
    if (eventFilter === 'all') return reversed.slice(0, 80);
    return reversed.filter((ev) => ev.event === eventFilter).slice(0, 80);
  }, [events, eventFilter]);

  const handleSyncPending = async () => {
    setSyncingPending(true);
    try {
      await flushOfflineTelemetry();
    } finally {
      setPendingCount(getPendingTelemetryCount());
      setSyncingPending(false);
    }
  };

  const handleCreateInstance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInstanceName.trim() || creatingInstance) return;
    setCreatingInstance(true);
    setCloudError(null);
    try {
      const created = await createSessionInstance({
        name: newInstanceName,
        defaultLang: newInstanceLang,
        notes: newInstanceNotes,
      });
      setNewInstanceName('');
      setNewInstanceNotes('');
      setInstanceFilter(created.id);
      setActionBanner(`Created session instance "${created.name}" — share link ready to copy.`);
      window.setTimeout(() => setActionBanner(null), 4000);
    } catch (error) {
      setCloudError(error instanceof Error ? error.message : String(error));
    } finally {
      setCreatingInstance(false);
    }
  };

  const handleCopyShareLink = async (instId: string, lang: Lang) => {
    const url = getUserShareUrl(instId, lang);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(instId);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setActionBanner(`Share link: ${url}`);
    }
  };

  const handleConfirmDeleteInstance = async (instId: string, alsoDeleteEvents: boolean) => {
    setDeletingInstanceId(instId);
    setCloudError(null);
    try {
      const removed = await deleteSessionInstance(instId, alsoDeleteEvents);
      if (instanceFilter === instId) setInstanceFilter('all');
      setConfirmDeleteInstanceId(null);
      setActionBanner(
        alsoDeleteEvents
          ? `Deleted session instance and ${removed} telemetry events.`
          : 'Deleted session instance.'
      );
      window.setTimeout(() => setActionBanner(null), 3500);
    } catch (error) {
      setCloudError(error instanceof Error ? error.message : String(error));
    } finally {
      setDeletingInstanceId(null);
    }
  };

  const handleResetTelemetry = async () => {
    setResetting(true);
    setCloudError(null);
    try {
      const targetInstance = instanceFilter === 'all' ? undefined : instanceFilter;
      const deletedCount = await resetCloudTelemetry(targetInstance);
      setConfirmResetOpen(false);
      setActionBanner(
        targetInstance
          ? `Reset complete: deleted ${deletedCount} events for instance "${targetInstance}".`
          : `Reset complete: deleted ${deletedCount} cloud events and cleared local queue.`
      );
      window.setTimeout(() => setActionBanner(null), 4000);
    } catch (error) {
      setCloudError(error instanceof Error ? error.message : String(error));
    } finally {
      setResetting(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saathi-telemetry-${instanceFilter}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = [
      'timestamp',
      'instance_id',
      'event',
      'session_id',
      'language',
      'persona',
      'params',
    ];
    const rows = events.map((ev) =>
      [
        escapeCsv(ev.timestamp),
        escapeCsv(ev.instance_id || 'default'),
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
    a.download = `saathi-telemetry-${instanceFilter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // STRICT ADMIN GATE: Regular users have ZERO telemetry dashboard access
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-[#E6E3F3] p-6 max-w-sm w-full text-center shadow-sm">
          <p className="text-sm font-bold text-[#5B5775]">Verifying admin access…</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8F7FC] text-[#1E1B4B] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-[#E6E3F3] p-6 max-w-md w-full shadow-md space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] text-[#7C3AED] flex items-center justify-center shrink-0">
              {user ? <ShieldAlert className="w-6 h-6 text-[#DC2626]" /> : <Lock className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="text-lg font-extrabold">
                {user ? 'Admin Access Required' : 'Saathi Team Telemetry'}
              </h1>
              <p className="text-xs text-[#5B5775]">
                {user
                  ? `Signed in as ${user.email}, which is not an authorized team admin account.`
                  : 'Sign in with an authorized team Google account to view live product telemetry, screen heatmaps, and session instances.'}
              </p>
            </div>
          </div>

          {cloudError ? (
            <p className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] rounded-xl p-3">
              {cloudError}
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            {!user ? (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleSignIn}
                className="min-h-[48px] w-full px-4 rounded-2xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{authLoading ? 'Signing in…' : 'Team Admin Sign-In (Google)'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="min-h-[48px] w-full px-4 rounded-2xl bg-[#FEE2E2] text-[#B91C1C] font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="min-h-[48px] w-full px-4 rounded-2xl bg-[#F8F7FC] border border-[#E6E3F3] text-[#1E1B4B] font-bold text-sm inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Saathi</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const totalLang = Math.max(1, pm.enCount + pm.hiCount);
  const enPct = Math.round((pm.enCount / totalLang) * 100);
  const hiPct = 100 - enPct;
  const activeScreenMeta = SCREENS.find((s) => s.id === selectedScreen) || SCREENS[0];

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#1E1B4B] p-4 pb-14 max-w-6xl mx-auto space-y-4">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] px-3.5 rounded-xl bg-white border border-[#E6E3F3] font-bold text-sm inline-flex items-center gap-1.5 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Saathi</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-xs font-extrabold">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
            <span>LIVE REAL-TIME</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pendingCount > 0 ? (
            <button
              type="button"
              disabled={syncingPending}
              onClick={handleSyncPending}
              className="min-h-[42px] px-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-extrabold inline-flex items-center gap-1.5"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{syncingPending ? 'Syncing…' : `Sync ${pendingCount} offline`}</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[42px] px-3 rounded-xl bg-white text-[#1E1B4B] border border-[#E6E3F3] font-bold text-xs inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#16A34A]" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[42px] px-3 rounded-xl bg-[#F3EEFF] text-[#6D28D9] border border-[#DDD6FE] font-bold text-xs inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen((p) => !p)}
            className="min-h-[42px] px-3 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] font-extrabold text-xs inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Telemetry</span>
          </button>

          <span className="text-xs font-bold text-[#15803D] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-2 rounded-xl">
            {user.email}
          </span>

          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="min-h-[42px] px-3 rounded-xl bg-white border border-[#E6E3F3] text-xs font-bold inline-flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Inline Two-Step Reset Confirmation */}
      {confirmResetOpen ? (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-[#991B1B]">
              {instanceFilter === 'all'
                ? `Reset ALL live Firestore telemetry (${events.length} events shown)?`
                : `Reset telemetry for instance "${instanceFilter}" (${events.length} events)?`}
            </p>
            <p className="text-xs text-[#B91C1C]">
              This permanently deletes the matching cloud events from Firestore and resets metrics to zero in real time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={resetting}
              onClick={handleResetTelemetry}
              className="min-h-[42px] px-4 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-extrabold"
            >
              {resetting ? 'Resetting…' : 'Confirm Reset'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="min-h-[42px] px-3 rounded-xl bg-white border border-[#E6E3F3] text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {actionBanner ? (
        <div className="bg-[#DCFCE7] border border-[#86EFAC] text-[#14532D] rounded-2xl px-4 py-2.5 text-xs font-bold">
          {actionBanner}
        </div>
      ) : null}

      {cloudError ? (
        <div className="text-xs font-semibold text-[#B91C1C] bg-[#FEE2E2] border border-[#FECACA] rounded-2xl p-3 overflow-x-auto">
          {cloudError}
        </div>
      ) : null}

      {/* 1. Shareable Session Instances Manager */}
      <section className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#7C3AED]" />
              <span>Shareable Pilot Session Instances (Admin Only)</span>
            </h2>
            <p className="text-xs text-[#5B5775]">
              Create a tracked session link and share it with teachers. Users never see or access telemetry.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#5B5775]">Scope:</span>
            <select
              aria-label="Filter dashboard by session instance"
              value={instanceFilter}
              onChange={(e) => setInstanceFilter(e.target.value)}
              className="min-h-[38px] px-3 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] text-xs font-extrabold text-[#6D28D9]"
            >
              <option value="all">All Instances ({cloudEvents.length} events)</option>
              <option value="default">
                Organic / Default ({instanceRollup.default?.events || 0} events)
              </option>
              {instances.map((inst) => (
                <option key={inst.id} value={inst.id}>
                  {inst.name} ({instanceRollup[inst.id]?.events || 0} events)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Create New Session Instance Form */}
        <form
          onSubmit={handleCreateInstance}
          className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1"
        >
          <input
            type="text"
            maxLength={80}
            value={newInstanceName}
            onChange={(e) => setNewInstanceName(e.target.value)}
            placeholder="Instance name (e.g. Patna Block Pilot)"
            className="sm:col-span-5 min-h-[44px] px-3 rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] text-xs font-semibold focus:outline-none focus:border-[#7C3AED]"
          />
          <select
            aria-label="Default language for link"
            value={newInstanceLang}
            onChange={(e) => setNewInstanceLang(e.target.value === 'hi' ? 'hi' : 'en')}
            className="sm:col-span-2 min-h-[44px] px-3 rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] text-xs font-bold"
          >
            <option value="en">Default: EN</option>
            <option value="hi">Default: HI</option>
          </select>
          <input
            type="text"
            maxLength={200}
            value={newInstanceNotes}
            onChange={(e) => setNewInstanceNotes(e.target.value)}
            placeholder="Optional cohort note"
            className="sm:col-span-3 min-h-[44px] px-3 rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] text-xs font-medium focus:outline-none focus:border-[#7C3AED]"
          />
          <button
            type="submit"
            disabled={!newInstanceName.trim() || creatingInstance}
            className="sm:col-span-2 min-h-[44px] px-3 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] disabled:bg-[#CBD5E1] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{creatingInstance ? 'Creating…' : 'Create'}</span>
          </button>
        </form>

        {/* Active Instances Cards */}
        {instances.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
            {instances.map((inst) => {
              const stat = instanceRollup[inst.id];
              const shareUrl = getUserShareUrl(inst.id, inst.defaultLang);
              const isSelected = instanceFilter === inst.id;
              const isConfirmingDel = confirmDeleteInstanceId === inst.id;

              return (
                <div
                  key={inst.id}
                  className={`rounded-2xl border p-3 transition-colors ${
                    isSelected
                      ? 'bg-[#F5F0FF] border-[#7C3AED]'
                      : 'bg-[#F8F7FC] border-[#E6E3F3]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1E1B4B] truncate">
                        {inst.name}
                      </p>
                      <p className="text-[11px] text-[#5B5775] truncate">
                        ID: {inst.id} · Lang: {inst.defaultLang.toUpperCase()}
                        {inst.notes ? ` · ${inst.notes}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 text-[11px] font-extrabold tabular-nums">
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E6E3F3]">
                        {stat?.sessions.size || 0} users
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-[#E6E3F3] text-[#7C3AED]">
                        {stat?.events || 0} ev
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-[11px] font-mono text-[#4B4766] bg-white border border-[#E6E3F3] rounded-lg px-2.5 py-1.5 truncate select-all">
                    {shareUrl}
                  </p>

                  {isConfirmingDel ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingInstanceId === inst.id}
                        onClick={() => handleConfirmDeleteInstance(inst.id, true)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#DC2626] text-white text-[11px] font-extrabold"
                      >
                        {deletingInstanceId === inst.id ? 'Deleting…' : 'Delete + Events'}
                      </button>
                      <button
                        type="button"
                        disabled={deletingInstanceId === inst.id}
                        onClick={() => handleConfirmDeleteInstance(inst.id, false)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-bold"
                      >
                        Keep Events
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteInstanceId(null)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-white border border-[#E6E3F3] text-[11px] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(inst.id, inst.defaultLang)}
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        {copiedId === inst.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy User Link</span>
                          </>
                        )}
                      </button>

                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `Namaste! Try Saathi here: ${shareUrl}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[36px] px-2.5 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </a>

                      <button
                        type="button"
                        onClick={() =>
                          setInstanceFilter((prev) => (prev === inst.id ? 'all' : inst.id))
                        }
                        className={`min-h-[36px] px-2.5 rounded-lg text-xs font-bold border ${
                          isSelected
                            ? 'bg-[#1E1B4B] text-white border-[#1E1B4B]'
                            : 'bg-white text-[#1E1B4B] border-[#E6E3F3]'
                        }`}
                      >
                        {isSelected ? 'Filtering Live' : 'Inspect Live'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteInstanceId(inst.id)}
                        aria-label={`Delete ${inst.name}`}
                        className="min-h-[36px] px-2 rounded-lg bg-white border border-[#FECACA] text-[#DC2626] hover:bg-[#FEE2E2] ml-auto inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#5B5775]">
            No custom session instances yet. Create one above to generate a dedicated shareable link.
          </p>
        )}
      </section>

      {/* 2. Expert PM North Star & Real-Time Health Scorecard */}
      <section className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#7C3AED]" />
            <div>
              <h1 className="text-lg font-extrabold leading-tight">
                Saathi Live Product Telemetry (PM Command Center)
              </h1>
              <p className="text-xs text-[#5B5775]">
                Real-time Firestore stream ·{' '}
                {hasMeasurementId ? 'GA4 active' : 'Firestore real-time analytics'} ·{' '}
                {pm.lastEventIso
                  ? `Last event ${new Date(pm.lastEventIso).toLocaleTimeString()}`
                  : 'Waiting for events'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
              <Activity className="w-3.5 h-3.5" />
              <span>{pm.eventsPerMin} ev/min (5m)</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] p-3">
            <p className="text-xs font-bold text-[#166534]">Live Active (≤5m)</p>
            <p className="text-2xl font-black text-[#15803D] tabular-nums mt-0.5">
              {pm.activeSessions5m}
            </p>
            <p className="text-[11px] text-[#166534]/80 tabular-nums">
              {pm.totalSessions} total sessions
            </p>
          </div>

          <div className="rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] p-3">
            <p className="text-xs font-bold text-[#6D28D9]">North Star Actions</p>
            <p className="text-2xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {pm.northStarActions}
            </p>
            <p className="text-[11px] text-[#5B5775] tabular-nums">
              Levels solved + voice solutions
            </p>
          </div>

          <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3">
            <p className="text-xs font-bold text-[#1D4ED8]">Activation Rate</p>
            <p className="text-2xl font-black text-[#1E3A8A] tabular-nums mt-0.5">
              {pm.activationRate}%
            </p>
            <p className="text-[11px] text-[#1D4ED8]/80">
              Sessions tapping Plan or Voice
            </p>
          </div>

          <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-3">
            <p className="text-xs font-bold text-[#9A3412]">Level Completion Rate</p>
            <p className="text-2xl font-black text-[#EA580C] tabular-nums mt-0.5">
              {pm.taskCompletionRate}%
            </p>
            <p className="text-[11px] text-[#9A3412]/80">
              Solved / Opened levels
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
            <p className="text-xs font-bold text-[#5B5775]">Time to First Tap</p>
            <p className="text-xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {pm.avgTtfaMs !== null ? `${(pm.avgTtfaMs / 1000).toFixed(1)}s` : '—'}
            </p>
            <p className="text-[11px] text-[#5B5775] tabular-nums">
              Median: {pm.p50TtfaMs !== null ? `${(pm.p50TtfaMs / 1000).toFixed(1)}s` : '—'}
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
            <p className="text-xs font-bold text-[#5B5775]">Voice Adoption</p>
            <p className="text-xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {pm.voiceAdoptionRate}%
            </p>
            <p className="text-[11px] text-[#5B5775] tabular-nums">
              Mic completion: {pm.micCompletionRate}%
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
            <p className="text-xs font-bold text-[#5B5775]">WhatsApp Viral Rate</p>
            <p className="text-xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {pm.viralShareRate}%
            </p>
            <p className="text-[11px] text-[#5B5775]">
              Shares / North Star wins
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3">
            <p className="text-xs font-bold text-[#5B5775]">Guide Completion</p>
            <p className="text-xl font-black text-[#1E1B4B] tabular-nums mt-0.5">
              {pm.guideCompletionRate}%
            </p>
            <p className="text-[11px] text-[#5B5775] tabular-nums">
              Total events: {events.length}
            </p>
          </div>
        </div>

        {/* Language & Persona Split */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#F1EEF9]">
          <div>
            <div className="flex justify-between text-xs font-bold mb-1 tabular-nums">
              <span>English: {pm.enCount} ({enPct}%)</span>
              <span>Hindi: {pm.hiCount} ({hiPct}%)</span>
            </div>
            <div className="h-2.5 rounded-full bg-[#FDE68A] overflow-hidden">
              <div className="h-full bg-[#7C3AED] transition-all" style={{ width: `${enPct}%` }} />
            </div>
          </div>
          <div className="flex items-center justify-between text-xs font-bold bg-[#F8F7FC] border border-[#E6E3F3] rounded-xl px-3 py-2 tabular-nums">
            <span className="text-[#5B5775]">Role Activity Split:</span>
            <span>
              Teachers {pm.teacherCount} · Headmasters {pm.hmCount}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Per-Screen Live Thermal Heatmap & Hotspots */}
      <section className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#EA580C]" />
              <span>Live Screen Interaction Heatmap</span>
            </h2>
            <p className="text-xs text-[#5B5775]">
              Real-time tap density (blue = low, yellow = medium, red = hot) & top clicked zones per screen
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-[#FFF7ED] text-[#9A3412] border border-[#FED7AA]">
              {heatmapData.totalTaps} taps
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F8F7FC] text-[#1E1B4B] border border-[#E6E3F3]">
              {heatmapData.views} views · {heatmapData.avgDwellSec}s avg dwell
            </span>
          </div>
        </div>

        {/* Screen Selector Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {SCREENS.map((scr) => {
            const tapCnt =
              scr.id === 'all'
                ? Object.values(pm.tapPointsByScreen).reduce((a, b) => a + b.length, 0)
                : (pm.tapPointsByScreen[scr.id] || []).length;
            const active = selectedScreen === scr.id;
            return (
              <button
                key={scr.id}
                type="button"
                onClick={() => setSelectedScreen(scr.id)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold border transition-colors tabular-nums ${
                  active
                    ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                    : 'bg-[#F8F7FC] text-[#1E1B4B] border-[#E6E3F3] hover:border-[#C4B5FD]'
                }`}
              >
                {scr.label} ({tapCnt})
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Actual Screen Preview + Thermal SVG Heatmap */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-[270px] h-[480px] rounded-[28px] border-4 border-[#1E1B4B] bg-[#F8F7FC] overflow-hidden shadow-md shrink-0">
              {/* Actual Live Screen Snapshot */}
              <ScreenSnapshotPreview screenId={selectedScreen} />

              {/* Real-Time SVG Thermal Overlay */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <defs>
                  <radialGradient id="heat-hot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#EF4444" stopOpacity="0.82" />
                    <stop offset="40%" stopColor="#F97316" stopOpacity="0.58" />
                    <stop offset="72%" stopColor="#FACC15" stopOpacity="0.30" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat-warm" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F97316" stopOpacity="0.65" />
                    <stop offset="50%" stopColor="#FACC15" stopOpacity="0.38" />
                    <stop offset="80%" stopColor="#06B6D4" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat-cool" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.55" />
                    <stop offset="55%" stopColor="#3B82F6" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {heatmapData.clusters.map((c, idx) => {
                  const ratio = c.count / heatmapData.maxCluster;
                  const fillUrl =
                    ratio >= 0.65
                      ? 'url(#heat-hot)'
                      : ratio >= 0.3
                      ? 'url(#heat-warm)'
                      : 'url(#heat-cool)';
                  const radius = 9 + ratio * 10;
                  return (
                    <circle
                      key={`${c.x}_${c.y}_${idx}`}
                      cx={c.x}
                      cy={c.y}
                      r={radius}
                      fill={fillUrl}
                    />
                  );
                })}
              </svg>

              {/* Cluster Hotspot Badges */}
              {heatmapData.clusters.slice(0, 8).map((c, idx) => (
                <div
                  key={`pin_${idx}`}
                  style={{ left: `${c.x}%`, top: `${c.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full bg-[#1E1B4B]/85 text-white text-[9px] font-black tabular-nums shadow-xs pointer-events-none"
                >
                  {c.count}
                </div>
              ))}

              {heatmapData.totalTaps === 0 ? (
                <div className="absolute bottom-14 left-3 right-3 flex justify-center pointer-events-none">
                  <span className="px-2.5 py-1 rounded-full bg-[#1E1B4B]/80 text-white text-[10px] font-bold shadow-sm">
                    0 taps recorded on {activeScreenMeta.label} yet
                  </span>
                </div>
              ) : null}
            </div>
          </div>

          {/* Right: Top Hotspots & Screen Matrix */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-3.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#7C3AED] mb-2.5">
                Top Clicked Elements — {activeScreenMeta.label}
              </h3>
              {heatmapData.topElements.length === 0 ? (
                <p className="text-xs text-[#5B5775]">No element taps recorded yet for this screen.</p>
              ) : (
                <div className="space-y-2">
                  {heatmapData.topElements.map((item) => (
                    <div key={item.elementId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="font-mono text-[#1E1B4B] truncate">{item.elementId}</span>
                        <span className="text-[#EA580C] tabular-nums shrink-0">
                          {item.count} taps ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E6E3F3] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#EF4444]"
                          style={{ width: `${Math.max(8, item.pct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cross-Screen Comparison Matrix */}
            <div className="rounded-xl border border-[#E6E3F3] overflow-hidden">
              <div className="bg-[#F8F7FC] px-3.5 py-2 border-b border-[#E6E3F3]">
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#5B5775]">
                  Per-Screen Engagement & Friction Matrix
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-white border-b border-[#F1EEF9] text-[#5B5775]">
                    <tr>
                      <th className="px-3 py-2 font-bold">Screen</th>
                      <th className="px-3 py-2 font-bold text-right">Views</th>
                      <th className="px-3 py-2 font-bold text-right">Taps</th>
                      <th className="px-3 py-2 font-bold text-right">Avg Dwell</th>
                      <th className="px-3 py-2 font-bold text-right">Listen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EEF9]">
                    {SCREENS.filter((s) => s.id !== 'all').map((s) => {
                      const v = pm.screenViews[s.id] || 0;
                      const t = (pm.tapPointsByScreen[s.id] || []).length;
                      const dSum = pm.screenDwellSum[s.id] || 0;
                      const dCnt = pm.screenDwellCount[s.id] || 0;
                      const avgD = dCnt > 0 ? Math.round(dSum / dCnt) : 0;
                      const tts = pm.screenTts[s.id] || 0;
                      return (
                        <tr
                          key={s.id}
                          onClick={() => setSelectedScreen(s.id)}
                          className={`cursor-pointer hover:bg-[#FAF8FF] ${
                            selectedScreen === s.id ? 'bg-[#F3EEFF]' : ''
                          }`}
                        >
                          <td className="px-3 py-2 font-bold text-[#1E1B4B]">{s.label}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{v}</td>
                          <td className="px-3 py-2 text-right tabular-nums font-bold text-[#7C3AED]">
                            {t}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">
                            {avgD > 0 ? `${avgD}s` : '—'}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">{tts}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AARRR Conversion Funnel & 3-Step Onboarding */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#7C3AED] mb-3">
            AARRR Core Product Funnel (Live)
          </h2>
          <div className="space-y-2.5">
            {aarrrFunnel.map((step, idx) => {
              const pct = Math.round((step.count / maxFunnel) * 100);
              const prevCount = idx > 0 ? aarrrFunnel[idx - 1].count : null;
              const stepConv =
                prevCount && prevCount > 0
                  ? Math.min(100, Math.round((step.count / prevCount) * 100))
                  : null;
              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                    <span className="text-[#1E1B4B]">{step.label}</span>
                    <span className="text-[#7C3AED]">
                      {step.count}
                      {stepConv !== null ? (
                        <span className="text-[#5B5775] font-semibold"> ({stepConv}% conv)</span>
                      ) : null}
                    </span>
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

        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs space-y-4">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#7C3AED] mb-2.5">
              3-Step User Guide Onboarding
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {guideFunnel.map((item) => (
                <div key={item.label} className="rounded-xl bg-[#F8F7FC] border border-[#E6E3F3] p-2.5">
                  <p className="text-[11px] font-semibold text-[#5B5775]">{item.label}</p>
                  <p className="text-lg font-black text-[#1E1B4B] tabular-nums">{item.count}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#16A34A] mb-2.5">
              Voice, Ask Saathi & Virality
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {voiceAndShare.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-2.5"
                >
                  <p className="text-[11px] font-semibold text-[#166534]">{metric.label}</p>
                  <p className="text-lg font-black text-[#15803D] tabular-nums">{metric.count}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Leaderboard / XP & Most Tapped Plans */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-xs font-bold uppercase tracking-wide text-[#D97706] mb-2.5">
            Leaderboard, Language & XP Economy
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

        <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs">
          <h2 className="text-sm font-extrabold mb-3">Most Tapped Plans</h2>
          {pm.topThemes.length === 0 ? (
            <p className="text-xs text-[#5B5775]">No plan card taps yet.</p>
          ) : (
            <div className="space-y-2.5">
              {pm.topThemes.map((item) => {
                const barPct = Math.round((item.count / pm.maxThemeCount) * 100);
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
          )}
        </div>
      </div>

      {/* 6. All Event Counts + Filterable Live Event Stream */}
      <div className="bg-white rounded-2xl border border-[#E6E3F3] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold">Live Event Stream & Type Breakdown</h2>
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

        <div className="flex flex-wrap gap-1.5">
          {sortedCounts.map(([name, count]) => (
            <button
              key={name}
              type="button"
              onClick={() => setEventFilter((prev) => (prev === name ? 'all' : name))}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold tabular-nums ${
                eventFilter === name
                  ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                  : 'bg-[#F8F7FC] text-[#1E1B4B] border-[#E6E3F3]'
              }`}
            >
              {name}: {count}
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto">
          {filteredLog.length === 0 ? (
            <p className="text-xs text-[#5B5775]">No matching events yet.</p>
          ) : (
            filteredLog.map((ev) => (
              <div
                key={ev.id}
                className="text-xs bg-[#F8F7FC] border border-[#E6E3F3] rounded-xl p-2.5 flex flex-col gap-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span className="text-[#6D28D9]">
                    {ev.event}{' '}
                    <span className="text-[11px] font-semibold text-[#5B5775]">
                      [{ev.instance_id || 'default'}]
                    </span>
                  </span>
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
