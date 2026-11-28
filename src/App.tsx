import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  HelpCircle,
  Home,
  Mic,
  Trophy,
  Languages,
  Pause,
  Play,
  Square,
  X,
} from 'lucide-react';
import {
  COMMUNITY_FEED_SAMPLE,
  THEMES,
  type FeedPost,
  type Lang,
  type ThemeItem,
} from './data';
import { SaathiSparkle } from './components/SaathiMascot';
import { FirstRunWalkthrough, SplashScreen, type TourStage } from './components/SplashAndWalkthrough';
import { ProblemsHome } from './components/ProblemsHome';
import { ThemePathView, WeekCardView, WinModal } from './components/ThemeAndWeek';
import { SpeakTab } from './components/SpeakTab';
import { WinsTab } from './components/WinsTab';
import { AskSaathiSheet } from './components/AskSaathiSheet';
import { TelemetryDashboard } from './components/TelemetryDashboard';
import { DailyGoalNotification } from './components/DailyGoalNotification';
import {
  flushOfflineTelemetry,
  getTelemetryInstanceId,
  logEvent,
  setTelemetryInstanceId,
} from './utils/telemetry';
import { stepStorageKey } from './utils/gamification';
import {
  dismissDailyGoalReminder,
  getDailyGoalStatus,
  recordDailyStepCompleted,
  type DailyGoalStatus,
} from './utils/dailyGoal';
import {
  dismissNoVoiceHint,
  pauseOrResumeSpeaking,
  stopSpeaking,
  subscribeVoiceStatus,
  type VoicePlaybackState,
} from './utils/voice';

const STORAGE_KEYS = {
  lang: 'saathi_lang',
  progress: 'saathi_progress',
  steps: 'saathi_mini_steps',
  points: 'saathi_points',
  badges: 'saathi_badges',
  feed: 'saathi_feed_posts',
  walkthrough: 'saathi_walkthrough_v3_seen',
  resetFlag: 'saathi_v2_zero_reset',
  enDefaultFlag: 'saathi_v3_en_default',
};

function ensureInitialZeroReset(): void {
  try {
    if (!localStorage.getItem(STORAGE_KEYS.resetFlag)) {
      localStorage.setItem(STORAGE_KEYS.points, '0');
      localStorage.setItem(STORAGE_KEYS.progress, '{}');
      localStorage.setItem(STORAGE_KEYS.steps, '{}');
      localStorage.setItem('saathi_rewarded_steps', '{}');
      localStorage.setItem(STORAGE_KEYS.badges, '[]');
      localStorage.setItem(STORAGE_KEYS.resetFlag, '1');
    }
    if (!localStorage.getItem(STORAGE_KEYS.enDefaultFlag)) {
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify('en'));
      localStorage.setItem(STORAGE_KEYS.enDefaultFlag, '1');
    }
  } catch {
    // ignore storage errors
  }
}

function applyInstanceUrlParams(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const instanceParam = params.get('s');
    const langParam = params.get('l');
    if (instanceParam) {
      setTelemetryInstanceId(instanceParam);
    }
    if (langParam === 'en' || langParam === 'hi') {
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(langParam));
    }
  } catch {
    // ignore URL/storage errors
  }
}

ensureInitialZeroReset();
applyInstanceUrlParams();

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export default function App() {
  // Hidden /#dashboard telemetry route & shared link detection
  const [isDashboardRoute, setIsDashboardRoute] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.hash === '#dashboard'
  );
  const [isSharedLinkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(new URLSearchParams(window.location.search).get('s')?.trim());
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onHashChange = () => {
      setIsDashboardRoute(window.location.hash === '#dashboard');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Core persisted app state (English first, switchable anytime)
  const [lang, setLang] = useState<Lang>(() => readStorage<Lang>(STORAGE_KEYS.lang, 'en'));
  const [progress, setProgress] = useState<Record<string, number[]>>(() =>
    readStorage<Record<string, number[]>>(STORAGE_KEYS.progress, {})
  );
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(STORAGE_KEYS.steps, {})
  );
  const [points, setPoints] = useState<number>(() => readStorage<number>(STORAGE_KEYS.points, 0));
  const [badges, setBadges] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.badges, [])
  );
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(() =>
    readStorage<FeedPost[]>(STORAGE_KEYS.feed, COMMUNITY_FEED_SAMPLE)
  );

  // Navigation state
  const [showSplash, setShowSplash] = useState<boolean>(
    () => !(typeof window !== 'undefined' && window.location.hash === '#dashboard')
  );
  const [showWalkthrough, setShowWalkthrough] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'problems' | 'speak' | 'wins'>('problems');
  const [winsInitialSegment, setWinsInitialSegment] = useState<'leaderboard' | 'feed'>(
    'leaderboard'
  );
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);
  const [selectedWeekNum, setSelectedWeekNum] = useState<1 | 2 | 3 | 4 | null>(null);
  const [askSheetOpen, setAskSheetOpen] = useState<boolean>(false);

  // Win modal state
  const [winState, setWinState] = useState<{
    theme: ThemeItem;
    weekNumber: 1 | 2 | 3 | 4;
    lineIndex: number;
  } | null>(null);

  // Voice playback status bar
  const [voiceStatus, setVoiceStatus] = useState<{
    state: VoicePlaybackState;
    label: string;
    noVoiceHint: boolean;
  }>({ state: 'idle', label: '', noVoiceHint: false });

  const [dailyGoal, setDailyGoal] = useState<DailyGoalStatus>(() => getDailyGoalStatus());

  const celebrationCounterRef = useRef<number>(0);
  const homeReadyTimeRef = useRef<number | null>(null);
  const firstTileLoggedRef = useRef<boolean>(false);
  const dailyGoalShownLoggedRef = useRef<boolean>(false);
  const currentScreenRef = useRef<string>('plans_home');
  const screenEnterTimeRef = useRef<number>(Date.now());
  const lastTapTimeRef = useRef<number>(0);

  const activeScreen = isDashboardRoute
    ? 'dashboard'
    : showWalkthrough
    ? 'walkthrough'
    : winState
    ? 'win_modal'
    : askSheetOpen
    ? 'ask_saathi'
    : activeTab === 'problems'
    ? selectedWeekNum
      ? 'level_detail'
      : selectedThemeId
      ? 'plan_levels'
      : 'plans_home'
    : activeTab === 'speak'
    ? 'speak'
    : winsInitialSegment === 'feed'
    ? 'wins_stories'
    : 'wins_leaderboard';

  useEffect(() => {
    logEvent('session_started', { initial_language: lang, screen: activeScreen }, lang);
    logEvent('language_selected', { initial_language: lang }, lang);
    void flushOfflineTelemetry();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isDashboardRoute || showSplash) return;
    const prevScreen = currentScreenRef.current;
    const now = Date.now();
    if (prevScreen && prevScreen !== activeScreen) {
      const dwellSec = Math.max(1, Math.round((now - screenEnterTimeRef.current) / 1000));
      logEvent('screen_dwell', { screen: prevScreen, duration_sec: dwellSec }, lang);
    }
    currentScreenRef.current = activeScreen;
    screenEnterTimeRef.current = now;
    logEvent('screen_viewed', { screen: activeScreen, source: prevScreen }, lang);
  }, [activeScreen, isDashboardRoute, showSplash, lang]);

  useEffect(() => {
    if (isDashboardRoute || showSplash) return;

    const handleGlobalTap = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 160) return;
      lastTapTimeRef.current = now;

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const xPct = Math.max(0, Math.min(100, Math.round((e.clientX / vw) * 100)));
      const yPct = Math.max(0, Math.min(100, Math.round((e.clientY / vh) * 100)));

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        '[data-track-id], button, a, textarea, input, select'
      ) as HTMLElement | null;

      let elementId = 'canvas_tap';
      if (interactive) {
        const trackAttr = interactive.getAttribute('data-track-id');
        const ariaAttr = interactive.getAttribute('aria-label');
        const rawText = interactive.textContent?.replace(/\s+/g, ' ').trim();
        const candidate = trackAttr || ariaAttr || rawText || interactive.tagName.toLowerCase();
        elementId = candidate
          .toLowerCase()
          .replace(/[^a-z0-9_]+/g, '_')
          .replace(/^_+|_+$/g, '')
          .slice(0, 64);
        if (!elementId) elementId = interactive.tagName.toLowerCase();
      }

      logEvent(
        'screen_tap',
        {
          screen: currentScreenRef.current,
          element_id: elementId,
          x_pct: xPct,
          y_pct: yPct,
        },
        lang
      );
    };

    document.addEventListener('click', handleGlobalTap, true);
    return () => document.removeEventListener('click', handleGlobalTap, true);
  }, [isDashboardRoute, showSplash, lang]);

  useEffect(() => {
    return subscribeVoiceStatus((snap) => {
      setVoiceStatus({
        state: snap.state,
        label: snap.label,
        noVoiceHint: snap.noVoiceHint,
      });
    });
  }, []);

  // Persist changes
  useEffect(() => writeStorage(STORAGE_KEYS.lang, lang), [lang]);
  useEffect(() => writeStorage(STORAGE_KEYS.progress, progress), [progress]);
  useEffect(() => writeStorage(STORAGE_KEYS.steps, checkedSteps), [checkedSteps]);
  useEffect(() => writeStorage(STORAGE_KEYS.points, points), [points]);
  useEffect(() => writeStorage(STORAGE_KEYS.badges, badges), [badges]);
  useEffect(() => writeStorage(STORAGE_KEYS.feed, feedPosts), [feedPosts]);

  // Keep <html lang> in sync
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Refresh 24-hour Daily Goal status periodically and on tab focus
  useEffect(() => {
    const syncDailyGoal = () => setDailyGoal(getDailyGoalStatus());
    const interval = window.setInterval(syncDailyGoal, 60_000);
    window.addEventListener('focus', syncDailyGoal);
    document.addEventListener('visibilitychange', syncDailyGoal);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', syncDailyGoal);
      document.removeEventListener('visibilitychange', syncDailyGoal);
    };
  }, []);

  const getWalkthroughKey = () => `saathi_walkthrough_v6_${getTelemetryInstanceId()}`;

  const handleSplashDone = useCallback(() => {
    setShowSplash(false);
    homeReadyTimeRef.current = Date.now();
    const seen = readStorage<boolean>(`saathi_walkthrough_v6_${getTelemetryInstanceId()}`, false);
    if (!seen) {
      setActiveTab('problems');
      setSelectedThemeId(null);
      setSelectedWeekNum(null);
      setShowWalkthrough(true);
    }
  }, []);

  const handleNavigateTourStage = useCallback((stage: TourStage) => {
    if (stage === 'plans_home') {
      setActiveTab('problems');
      setSelectedThemeId(null);
      setSelectedWeekNum(null);
    } else if (stage === 'plan_levels') {
      setActiveTab('problems');
      setSelectedThemeId(THEMES[0].id);
      setSelectedWeekNum(null);
    } else if (stage === 'speak') {
      setActiveTab('speak');
      setSelectedThemeId(null);
      setSelectedWeekNum(null);
    } else if (stage === 'wins') {
      setActiveTab('wins');
      setWinsInitialSegment('leaderboard');
      setSelectedThemeId(null);
      setSelectedWeekNum(null);
    }
  }, []);

  const handleCloseWalkthrough = () => {
    writeStorage(getWalkthroughKey(), true);
    setShowWalkthrough(false);
    setActiveTab('problems');
    setSelectedThemeId(null);
    setSelectedWeekNum(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleLanguage = () => {
    const next: Lang = lang === 'hi' ? 'en' : 'hi';
    setLang(next);
    logEvent('language_switched', { from: lang, to: next }, next);
  };

  const handleChangeLanguage = (next: Lang) => {
    if (next === lang) return;
    setLang(next);
    logEvent('language_switched', { from: lang, to: next }, next);
  };

  const handleSelectTheme = (theme: ThemeItem) => {
    if (!firstTileLoggedRef.current) {
      firstTileLoggedRef.current = true;
      const elapsed = homeReadyTimeRef.current
        ? Date.now() - homeReadyTimeRef.current
        : 0;
      logEvent(
        'first_tile_tapped',
        { theme_id: theme.id, time_to_first_tap_ms: elapsed },
        lang
      );
    }
    logEvent('tile_tapped', { theme_id: theme.id }, lang);

    if (!progress[theme.id] || progress[theme.id].length === 0) {
      logEvent('challenge_started', { theme_id: theme.id }, lang);
      // Reward user right as they begin exploring a topic
      if (points === 0) {
        setPoints(5);
      }
    }

    setSelectedThemeId(theme.id);
    setSelectedWeekNum(null);
    setActiveTab('problems');
  };

  const handleOpenWeek = (weekNum: 1 | 2 | 3 | 4) => {
    if (!selectedThemeId) return;
    logEvent('week_opened', { theme_id: selectedThemeId, week: weekNum }, lang);
    setSelectedWeekNum(weekNum);
  };

  const rewardedStepsRef = useRef<Record<string, boolean>>(
    readStorage<Record<string, boolean>>('saathi_rewarded_steps', {})
  );

  const handleToggleStep = (
    themeId: string,
    weekNum: 1 | 2 | 3 | 4,
    stepNum: 1 | 2 | 3
  ) => {
    const key = stepStorageKey(themeId, weekNum, stepNum);
    const wasChecked = Boolean(checkedSteps[key]);
    const nextChecked = !wasChecked;
    setCheckedSteps((prev) => ({ ...prev, [key]: nextChecked }));

    if (nextChecked) {
      setDailyGoal(recordDailyStepCompleted());
      if (!rewardedStepsRef.current[key]) {
        rewardedStepsRef.current[key] = true;
        writeStorage('saathi_rewarded_steps', rewardedStepsRef.current);

        const nextPoints = points + 5;
        setPoints(nextPoints);
        const newBadges = new Set(badges);
        newBadges.add('first-step');
        if (nextPoints >= 200) newBadges.add('district-leader');
        setBadges(Array.from(newBadges));
        logEvent(
          'step_checked',
          { theme_id: themeId, week: weekNum, step_number: stepNum, xp_awarded: 5 },
          lang
        );
      }
    }
  };

  const handleCompleteWeek = (explicitWeekNum?: 1 | 2 | 3 | 4) => {
    const targetWeekNum = explicitWeekNum ?? selectedWeekNum;
    if (!selectedThemeId || !targetWeekNum) return;
    const theme = THEMES.find((t) => t.id === selectedThemeId);
    if (!theme) return;

    const prevWeeks = progress[selectedThemeId] || [];
    const alreadyDone = prevWeeks.includes(targetWeekNum);

    let nextPoints = points;

    if (!alreadyDone) {
      const updatedWeeks = [...prevWeeks, targetWeekNum].sort((a, b) => a - b);
      const nextProgress = { ...progress, [selectedThemeId]: updatedWeeks };
      setProgress(nextProgress);
      nextPoints = points + 50;
      setPoints(nextPoints);

      const totalCompletedLevels = Object.values(nextProgress).reduce(
        (sum, arr) => sum + arr.length,
        0
      );

      const newBadges = new Set(badges);
      newBadges.add('first-step');
      if (totalCompletedLevels >= 4) newBadges.add('streak-4');
      if (nextPoints >= 200) newBadges.add('district-leader');
      if (updatedWeeks.length >= 4) {
        newBadges.add('problem-solver');
        logEvent('challenge_completed', { theme_id: selectedThemeId }, lang);
      }
      setBadges(Array.from(newBadges));
    }

    setDailyGoal(recordDailyStepCompleted());
    logEvent(
      'week_completed',
      { theme_id: selectedThemeId, week: targetWeekNum, repeat: alreadyDone },
      lang
    );

    celebrationCounterRef.current += 1;
    setWinState({
      theme,
      weekNumber: targetWeekNum,
      lineIndex: targetWeekNum + celebrationCounterRef.current,
    });
  };

  const handleWinNext = () => {
    if (!winState) return;
    const finishedWeek = winState.weekNumber;
    const wasDedicatedWeekCard = selectedWeekNum !== null;
    setWinState(null);
    if (finishedWeek < 4) {
      const nextWeek = (finishedWeek + 1) as 1 | 2 | 3 | 4;
      if (wasDedicatedWeekCard) {
        setSelectedWeekNum(nextWeek);
      }
      logEvent('week_opened', { theme_id: winState.theme.id, week: nextWeek }, lang);
    } else {
      setSelectedWeekNum(null);
      setSelectedThemeId(null);
    }
  };

  const handleAddSpeakPost = (post: FeedPost) => {
    setFeedPosts((prev) => [post, ...prev]);
    const nextPoints = points + 25;
    setPoints(nextPoints);
    const nextBadges = new Set(badges);
    nextBadges.add('voice-sharer');
    if (nextPoints >= 200) nextBadges.add('district-leader');
    setBadges(Array.from(nextBadges));
  };

  const handleClapPost = (postId: string) => {
    setFeedPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, claps: p.claps + 1 } : p))
    );
    logEvent('feed_clap', { screen: 'wins_stories', source: postId }, lang);
  };

  const suggestedDailyTheme =
    THEMES.find((t) => {
      const done = progress[t.id]?.length ?? 0;
      return done > 0 && done < 4;
    }) ||
    THEMES.find((t) => (progress[t.id]?.length ?? 0) === 0) ||
    THEMES[0];

  const showDailyGoalBanner =
    !showSplash &&
    !showWalkthrough &&
    !winState &&
    !askSheetOpen &&
    !isDashboardRoute &&
    dailyGoal.isReminderDue &&
    voiceStatus.state === 'idle' &&
    !voiceStatus.noVoiceHint;

  useEffect(() => {
    if (!showDailyGoalBanner || dailyGoalShownLoggedRef.current) return;
    dailyGoalShownLoggedRef.current = true;
    logEvent('daily_goal_shown', { theme_id: suggestedDailyTheme.id }, lang);
  }, [showDailyGoalBanner, suggestedDailyTheme.id, lang]);

  if (isDashboardRoute) {
    return (
      <TelemetryDashboard
        onExit={() => {
          window.location.hash = '';
          setIsDashboardRoute(false);
        }}
      />
    );
  }

  const activeTheme = selectedThemeId
    ? THEMES.find((t) => t.id === selectedThemeId) || null
    : null;
  const activeWeek =
    activeTheme && selectedWeekNum
      ? activeTheme.weeks.find((w) => w.weekNumber === selectedWeekNum) || null
      : null;

  const handleStartDailyGoalStep = (targetTheme: ThemeItem) => {
    logEvent('daily_goal_cta_tapped', { theme_id: targetTheme.id }, lang);
    setDailyGoal(dismissDailyGoalReminder());
    handleSelectTheme(targetTheme);
  };

  const handleDismissDailyGoal = () => {
    logEvent('daily_goal_dismissed', { theme_id: suggestedDailyTheme.id }, lang);
    setDailyGoal(dismissDailyGoalReminder());
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] text-[#1E1B4B] flex flex-col">
      {showSplash ? <SplashScreen lang={lang} onDone={handleSplashDone} /> : null}
      {!showSplash && showWalkthrough ? (
        <FirstRunWalkthrough
          lang={lang}
          onChangeLang={handleChangeLanguage}
          onNavigateStage={handleNavigateTourStage}
          onClose={handleCloseWalkthrough}
        />
      ) : null}
      {showDailyGoalBanner ? (
        <DailyGoalNotification
          lang={lang}
          suggestedTheme={suggestedDailyTheme}
          hoursSinceLastStep={dailyGoal.hoursSinceLastStep}
          streakDays={dailyGoal.streakDays}
          onStartStep={handleStartDailyGoalStep}
          onDismiss={handleDismissDailyGoal}
        />
      ) : null}

      {/* Top Bar (48px sticky, matching Saathi visual style) */}
      <header className="sticky top-0 z-30 h-12 bg-white border-b border-[#E6E3F3] px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab('problems');
            setSelectedThemeId(null);
            setSelectedWeekNum(null);
          }}
          className="min-h-[44px] inline-flex items-center gap-1.5 shrink-0"
        >
          <span className="text-xl font-black tracking-tight saathi-brand-gradient">
            Saathi
          </span>
          <SaathiSparkle className="w-5 h-5" />
        </button>

        {/* Compact XP Points strip */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('wins');
            setWinsInitialSegment('leaderboard');
          }}
          className="min-h-[44px] px-2 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold tabular-nums text-[#7C3AED] shrink-0"
          aria-label={lang === 'hi' ? 'अंक (XP)' : 'XP points'}
        >
          <span className="whitespace-nowrap">⭐ {points} XP</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isSharedLinkMode ? (
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#dashboard';
                setIsDashboardRoute(true);
              }}
              aria-label={lang === 'hi' ? 'टीम टेलीमेट्री डैशबोर्ड' : 'Open Team Telemetry Dashboard'}
              className="min-h-[38px] px-2.5 rounded-full bg-[#F3EEFF] hover:bg-[#EDE9FE] border border-[#C4B5FD] text-[#6D28D9] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'hi' ? 'डेटा' : 'Telemetry'}</span>
            </button>
          ) : null}

          <button
            type="button"
            data-track-id="header_guide_btn"
            onClick={() => {
              setActiveTab('problems');
              setSelectedThemeId(null);
              setSelectedWeekNum(null);
              setShowWalkthrough(true);
            }}
            aria-label={lang === 'hi' ? 'गाइड देखें' : 'Open 3-step guide'}
            className="min-h-[40px] min-w-[40px] rounded-full bg-[#F8F7FC] hover:bg-[#F3EEFF] border border-[#E6E3F3] text-[#6D28D9] inline-flex items-center justify-center"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Always-visible Language Toggle */}
          <button
            type="button"
            data-track-id="header_lang_toggle"
            data-tour-target="tour-lang-toggle"
            onClick={handleToggleLanguage}
            aria-label={lang === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें'}
            className="min-h-[40px] px-2.5 rounded-full bg-[#F8F7FC] hover:bg-[#F3EEFF] border border-[#DDD6FE] text-xs font-extrabold text-[#1E1B4B] inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap transition-colors"
          >
            <Languages className="w-4 h-4 text-[#7C3AED]" />
            <span>{lang === 'hi' ? 'हिं / EN' : 'EN / हिं'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {activeTab === 'problems' ? (
          activeTheme && activeWeek ? (
            <WeekCardView
              theme={activeTheme}
              week={activeWeek}
              lang={lang}
              isCompleted={(progress[activeTheme.id] || []).includes(activeWeek.weekNumber)}
              checkedSteps={checkedSteps}
              onToggleStep={handleToggleStep}
              onBack={() => setSelectedWeekNum(null)}
              onCompleteWeek={() => handleCompleteWeek(activeWeek.weekNumber)}
              onOpenAskSaathi={() => {
                logEvent(
                  'ai_sheet_opened',
                  { theme_id: activeTheme.id, week: activeWeek.weekNumber },
                  lang
                );
                setAskSheetOpen(true);
              }}
            />
          ) : activeTheme ? (
            <ThemePathView
              theme={activeTheme}
              lang={lang}
              points={points}
              completedWeeks={progress[activeTheme.id] || []}
              checkedSteps={checkedSteps}
              onToggleStep={handleToggleStep}
              onCompleteWeek={(weekNum) => handleCompleteWeek(weekNum)}
              onBack={() => setSelectedThemeId(null)}
              onOpenWeek={handleOpenWeek}
              onOpenAskSaathi={() => {
                logEvent('ai_sheet_opened', { theme_id: activeTheme.id }, lang);
                setAskSheetOpen(true);
              }}
            />
          ) : (
            <ProblemsHome
              lang={lang}
              progress={progress}
              dailyGoal={dailyGoal}
              onQuickStartDailyGoal={() => handleStartDailyGoalStep(suggestedDailyTheme)}
              onSelectTheme={handleSelectTheme}
            />
          )
        ) : activeTab === 'speak' ? (
          <SpeakTab
            lang={lang}
            onAddPost={handleAddSpeakPost}
            onGoToFeed={() => {
              setWinsInitialSegment('feed');
              setActiveTab('wins');
            }}
          />
        ) : (
          <WinsTab
            lang={lang}
            points={points}
            unlockedBadges={badges}
            feedPosts={feedPosts}
            progress={progress}
            checkedSteps={checkedSteps}
            initialSegment={winsInitialSegment}
            onSegmentChange={setWinsInitialSegment}
            onClapPost={handleClapPost}
            onOpenDashboard={
              !isSharedLinkMode
                ? () => {
                    window.location.hash = '#dashboard';
                    setIsDashboardRoute(true);
                  }
                : undefined
            }
          />
        )}
      </main>

      {/* Top-docked Audio Pause/Stop Control (keeps bottom thumb zone unobstructed) */}
      {voiceStatus.state !== 'idle' ? (
        <div className="fixed top-14 left-3 right-3 z-40 max-w-md mx-auto bg-[#1E1B4B] text-white rounded-2xl px-3.5 py-2 shadow-xl flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[#DDD6FE]">
              {voiceStatus.state === 'loading'
                ? lang === 'hi'
                  ? 'आवाज़ आ रही है…'
                  : 'Preparing voice…'
                : voiceStatus.state === 'paused'
                ? lang === 'hi'
                  ? 'रुका हुआ है'
                  : 'Paused'
                : lang === 'hi'
                ? 'आवाज़ सुन रहे हैं'
                : 'Listening'}
            </p>
            <p className="text-xs truncate text-white/90">{voiceStatus.label}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={pauseOrResumeSpeaking}
              aria-label={voiceStatus.state === 'paused' ? 'Resume audio' : 'Pause audio'}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
            >
              {voiceStatus.state === 'paused' ? (
                <Play className="w-4 h-4" />
              ) : (
                <Pause className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={stopSpeaking}
              aria-label="Stop audio"
              className="min-h-[44px] min-w-[44px] rounded-xl bg-[#E11D48] hover:bg-[#BE123C] flex items-center justify-center"
            >
              <Square className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>
      ) : voiceStatus.noVoiceHint ? (
        <div className="fixed top-14 left-3 right-3 z-40 max-w-md mx-auto bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] rounded-2xl px-3.5 py-2 shadow-lg flex items-center justify-between gap-2">
          <p className="text-xs font-bold leading-snug">
            {lang === 'hi'
              ? 'ऑफ़लाइन में इस फोन पर हिंदी आवाज़ पैक नहीं मिला — इंटरनेट होने पर फिर सुनें।'
              : 'Indian voice pack not found offline on this device — try again when online.'}
          </p>
          <button
            type="button"
            onClick={dismissNoVoiceHint}
            aria-label="Dismiss"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      {/* Bottom 3-Tab Navigation Bar with Voice Centered for Thumb Accessibility */}
      <nav
        aria-label={lang === 'hi' ? 'मुख्य नेविगेशन' : 'Primary navigation'}
        className="fixed bottom-0 left-0 right-0 z-30 h-14 bg-white border-t border-[#E6E3F3] grid grid-cols-3 items-center pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          data-track-id="nav_plans_tab"
          onClick={() => setActiveTab('problems')}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
            activeTab === 'problems' ? 'text-[#7C3AED]' : 'text-[#5B5775]'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="leading-none whitespace-nowrap">
            {lang === 'hi' ? 'प्लान' : 'Plans'}
          </span>
        </button>

        <button
          type="button"
          data-track-id="nav_speak_tab"
          data-tour-target="tour-speak-tab"
          onClick={() => setActiveTab('speak')}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold transition-transform active:scale-95 ${
            activeTab === 'speak' ? 'text-[#7C3AED]' : 'text-[#4B4766]'
          }`}
        >
          <span
            className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
              activeTab === 'speak'
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'bg-[#F3EEFF] text-[#7C3AED]'
            }`}
          >
            <Mic className="w-4 h-4" />
          </span>
          <span className="leading-none whitespace-nowrap">
            {lang === 'hi' ? 'बोलें' : 'Speak'}
          </span>
        </button>

        <button
          type="button"
          data-track-id="nav_wins_tab"
          data-tour-target="tour-wins-tab"
          onClick={() => setActiveTab('wins')}
          className={`min-h-[52px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
            activeTab === 'wins' ? 'text-[#7C3AED]' : 'text-[#5B5775]'
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span className="leading-none whitespace-nowrap">
            {lang === 'hi' ? 'जीत' : 'Wins'}
          </span>
        </button>
      </nav>

      {/* Ask Saathi Floating Bottom Sheet */}
      {askSheetOpen && activeTheme ? (
        <AskSaathiSheet
          theme={activeTheme}
          weekAction={activeWeek?.action[lang]}
          lang={lang}
          onClose={() => setAskSheetOpen(false)}
        />
      ) : null}

      {/* Win Celebration Modal */}
      {winState ? (
        <WinModal
          key={`${winState.theme.id}-${winState.weekNumber}`}
          theme={winState.theme}
          weekNumber={winState.weekNumber}
          lang={lang}
          points={points}
          lineIndex={winState.lineIndex}
          onNext={handleWinNext}
          onClose={() => setWinState(null)}
        />
      ) : null}
    </div>
  );
}
