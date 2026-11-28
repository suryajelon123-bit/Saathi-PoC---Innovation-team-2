import { getTelemetryInstanceId } from './telemetry';

export const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

export interface DailyGoalStatus {
  lastStepAt: number | null;
  dismissedAt: number | null;
  streakDays: number;
  goalMetToday: boolean;
  isReminderDue: boolean;
  hoursSinceLastStep: number | null;
}

function getKeys(instanceId = getTelemetryInstanceId()) {
  return {
    lastStep: `saathi_daily_last_step_${instanceId}`,
    lastDayKey: `saathi_daily_last_day_${instanceId}`,
    streak: `saathi_daily_streak_${instanceId}`,
    dismissed: `saathi_daily_dismissed_${instanceId}`,
  };
}

function readNum(key: string): number | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function getLocalDayKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDailyGoalStatus(now = Date.now()): DailyGoalStatus {
  const keys = getKeys();
  const lastStepAt = readNum(keys.lastStep);
  const dismissedAt = readNum(keys.dismissed);
  const streakDays = readNum(keys.streak) ?? 0;

  const msSinceLast = lastStepAt ? Math.max(0, now - lastStepAt) : null;
  const hoursSinceLastStep =
    msSinceLast !== null ? Math.floor(msSinceLast / (60 * 60 * 1000)) : null;

  const goalMetToday =
    lastStepAt !== null && now - lastStepAt < TWENTY_FOUR_HOURS_MS;

  const recentlyDismissed =
    dismissedAt !== null && now - dismissedAt < TWENTY_FOUR_HOURS_MS;

  const isReminderDue = !goalMetToday && !recentlyDismissed;

  return {
    lastStepAt,
    dismissedAt,
    streakDays,
    goalMetToday,
    isReminderDue,
    hoursSinceLastStep,
  };
}

export function recordDailyStepCompleted(now = Date.now()): DailyGoalStatus {
  const keys = getKeys();
  const todayKey = getLocalDayKey(now);
  const yesterdayKey = getLocalDayKey(now - TWENTY_FOUR_HOURS_MS);

  try {
    const prevDayKey = localStorage.getItem(keys.lastDayKey);
    const prevStreak = readNum(keys.streak) ?? 0;

    let nextStreak = prevStreak;
    if (prevDayKey === todayKey) {
      nextStreak = Math.max(1, prevStreak);
    } else if (prevDayKey === yesterdayKey) {
      nextStreak = prevStreak + 1;
    } else {
      nextStreak = 1;
    }

    localStorage.setItem(keys.lastStep, String(now));
    localStorage.setItem(keys.lastDayKey, todayKey);
    localStorage.setItem(keys.streak, String(nextStreak));
    localStorage.removeItem(keys.dismissed);
  } catch {
    // ignore storage quota errors
  }

  return getDailyGoalStatus(now);
}

export function dismissDailyGoalReminder(now = Date.now()): DailyGoalStatus {
  const keys = getKeys();
  try {
    localStorage.setItem(keys.dismissed, String(now));
  } catch {
    // ignore storage errors
  }
  return getDailyGoalStatus(now);
}
