import type { BilingualText, Lang, Persona, ThemeItem, WeekPlan } from '../data';
import {
  doc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { logAppEvent } from './analytics';

const QUEUE_KEY = 'saathi_telemetry_queue';
const PENDING_QUEUE_KEY = 'saathi_telemetry_pending';
const SESSION_KEY = 'saathi_session_id';

export interface TelemetryEvent {
  id: string;
  event: string;
  params: Record<string, string | number | boolean | undefined>;
  prototype_data: true;
  session_id: string;
  language: Lang;
  persona: Persona;
  timestamp: string;
  source?: 'local' | 'cloud';
}

let activePersona: Persona = 'teacher';

export function setTelemetryPersona(persona: Persona): void {
  activePersona = persona;
}

function getSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const generated = `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return 'sess_local';
  }
}

export function getTelemetryQueue(): TelemetryEvent[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearTelemetryQueue(): void {
  try {
    localStorage.removeItem(QUEUE_KEY);
  } catch {
    // ignore
  }
}

function clampString(val: unknown, max: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, max);
}

function clampInt(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val)) return undefined;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeEventName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return cleaned || 'app_event';
}

function sanitizeSessionId(sessionId: string): string {
  const cleaned = sessionId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return cleaned.length >= 4 ? cleaned : 'sess_local';
}

function buildFirestoreTelemetryPayload(entry: TelemetryEvent): Record<string, unknown> {
  const p = entry.params;
  const payload: Record<string, unknown> = {
    event: sanitizeEventName(entry.event),
    sessionId: sanitizeSessionId(entry.session_id),
    language: entry.language === 'en' ? 'en' : 'hi',
    persona: entry.persona === 'hm' ? 'hm' : 'teacher',
    prototypeData: true,
    clientTimestamp: entry.timestamp.slice(0, 40),
    createdAt: serverTimestamp(),
  };

  const initialLang = p.initial_language === 'hi' || p.initial_language === 'en' ? p.initial_language : undefined;
  if (initialLang) payload.initialLanguage = initialLang;

  const fromLang = p.from === 'hi' || p.from === 'en' ? p.from : undefined;
  if (fromLang) payload.fromLang = fromLang;

  const toLang = p.to === 'hi' || p.to === 'en' ? p.to : undefined;
  if (toLang) payload.toLang = toLang;

  const themeId = clampString(p.theme_id, 64);
  if (themeId) payload.themeId = themeId;

  const timeToFirstTapMs = clampInt(p.time_to_first_tap_ms, 0, 3600000);
  if (timeToFirstTapMs !== undefined) payload.timeToFirstTapMs = timeToFirstTapMs;

  const week = clampInt(p.week, 1, 4);
  if (week !== undefined) payload.week = week;

  const stepNumber = clampInt(p.step_number, 1, 3);
  if (stepNumber !== undefined) payload.stepNumber = stepNumber;

  if (typeof p.repeat === 'boolean') payload.repeat = p.repeat;
  if (typeof p.is_badge === 'boolean') payload.isBadge = p.is_badge;

  const channel = clampString(p.channel, 32);
  if (channel) payload.channel = channel;

  const screen = clampString(p.screen, 48);
  if (screen) payload.screen = screen;

  const source = clampString(p.source, 48);
  if (source) payload.source = source;

  const mode = clampString(p.mode, 32);
  if (mode) payload.mode = mode;

  const textLength = clampInt(p.length, 0, 5000);
  if (textLength !== undefined) payload.textLength = textLength;

  const scope = clampString(p.scope, 24);
  if (scope) payload.scope = scope;

  const depthPct = clampInt(p.depth_pct, 0, 100);
  if (depthPct !== undefined) payload.depthPct = depthPct;

  const durationSec = clampInt(p.duration_sec, 0, 86400);
  if (durationSec !== undefined) payload.durationSec = durationSec;

  const badgeId = clampString(p.badge_id, 64);
  if (badgeId) payload.badgeId = badgeId;

  if (typeof p.earned === 'boolean') payload.earned = p.earned;

  const xpAwarded = clampInt(p.xp_awarded, 0, 500);
  if (xpAwarded !== undefined) payload.xpAwarded = xpAwarded;

  return payload;
}

function getPendingQueue(): TelemetryEvent[] {
  try {
    const raw = localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getPendingTelemetryCount(): number {
  return getPendingQueue().length;
}

function savePendingQueue(items: TelemetryEvent[]): void {
  try {
    if (items.length === 0) {
      localStorage.removeItem(PENDING_QUEUE_KEY);
    } else {
      localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(items.slice(-50)));
    }
  } catch {
    // ignore storage errors
  }
}

function enqueuePendingEvent(entry: TelemetryEvent): void {
  const pending = getPendingQueue();
  if (pending.some((item) => item.id === entry.id)) return;
  pending.push(entry);
  savePendingQueue(pending);
}

function removePendingEvent(eventId: string): void {
  const pending = getPendingQueue();
  const next = pending.filter((item) => item.id !== eventId);
  if (next.length !== pending.length) {
    savePendingQueue(next);
  }
}

async function uploadEventToFirestore(entry: TelemetryEvent): Promise<boolean> {
  const path = `telemetry_events/${entry.id}`;
  const docPayload = buildFirestoreTelemetryPayload(entry);
  try {
    await setDoc(doc(db, 'telemetry_events', entry.id), docPayload);
    removePendingEvent(entry.id);
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
      removePendingEvent(entry.id);
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    // Network/offline error: queue for retry when back online
    enqueuePendingEvent(entry);
    return false;
  }
}

let flushingOffline = false;

export async function flushOfflineTelemetry(): Promise<void> {
  if (flushingOffline) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  const pending = getPendingQueue();
  if (pending.length === 0) return;
  flushingOffline = true;
  try {
    for (const ev of pending) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) break;
      const ok = await uploadEventToFirestore(ev);
      if (!ok) break;
    }
  } finally {
    flushingOffline = false;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void flushOfflineTelemetry();
  });
}

export function logEvent(
  eventName: string,
  params: Record<string, string | number | boolean | undefined> = {},
  language: Lang = 'en',
  personaOverride?: Persona
): void {
  const safeId = `ev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const entry: TelemetryEvent = {
    id: safeId,
    event: sanitizeEventName(eventName),
    params,
    prototype_data: true,
    session_id: getSessionId(),
    language,
    persona: personaOverride ?? activePersona,
    timestamp: new Date().toISOString(),
  };

  console.info('[Saathi Analytics]', entry.event, {
    ...entry.params,
    prototype_data: entry.prototype_data,
    session_id: entry.session_id,
    language: entry.language,
    persona: entry.persona,
  });

  try {
    const queue = getTelemetryQueue();
    queue.push(entry);
    const trimmed = queue.length > 600 ? queue.slice(queue.length - 600) : queue;
    localStorage.setItem(QUEUE_KEY, JSON.stringify(trimmed));
  } catch {
    // ignore local storage quota errors
  }

  // Emit to Firebase Analytics via logAppEvent
  void logAppEvent(entry.event, {
    ...entry.params,
    prototype_data: entry.prototype_data,
    session_id: entry.session_id,
    language: entry.language,
    persona: entry.persona,
  });

  // Persist non-PII event to Firestore for live Team Dashboard
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    enqueuePendingEvent(entry);
  } else {
    void uploadEventToFirestore(entry);
  }
}

export function subscribeCloudTelemetry(
  onEvents: (events: TelemetryEvent[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'telemetry_events';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(250));

  return onSnapshot(
    q,
    (snapshot) => {
      const mapped: TelemetryEvent[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const reconstructedParams: Record<string, string | number | boolean | undefined> = {};
        if (d.initialLanguage !== undefined)
          reconstructedParams.initial_language = String(d.initialLanguage);
        if (d.fromLang !== undefined) reconstructedParams.from = String(d.fromLang);
        if (d.toLang !== undefined) reconstructedParams.to = String(d.toLang);
        if (d.themeId !== undefined) reconstructedParams.theme_id = String(d.themeId);
        if (d.week !== undefined) reconstructedParams.week = Number(d.week);
        if (d.stepNumber !== undefined) reconstructedParams.step_number = Number(d.stepNumber);
        if (d.scope !== undefined) reconstructedParams.scope = String(d.scope);
        if (d.screen !== undefined) reconstructedParams.screen = String(d.screen);
        if (d.source !== undefined) reconstructedParams.source = String(d.source);
        if (d.mode !== undefined) reconstructedParams.mode = String(d.mode);
        if (d.textLength !== undefined) reconstructedParams.length = Number(d.textLength);
        if (d.channel !== undefined) reconstructedParams.channel = String(d.channel);
        if (d.timeToFirstTapMs !== undefined)
          reconstructedParams.time_to_first_tap_ms = Number(d.timeToFirstTapMs);
        if (d.durationSec !== undefined) reconstructedParams.duration_sec = Number(d.durationSec);
        if (d.depthPct !== undefined) reconstructedParams.depth_pct = Number(d.depthPct);
        if (d.badgeId !== undefined) reconstructedParams.badge_id = String(d.badgeId);
        if (d.earned !== undefined) reconstructedParams.earned = Boolean(d.earned);
        if (d.repeat !== undefined) reconstructedParams.repeat = Boolean(d.repeat);
        if (d.xpAwarded !== undefined) reconstructedParams.xp_awarded = Number(d.xpAwarded);

        return {
          id: docSnap.id,
          event: typeof d.event === 'string' ? d.event : 'unknown',
          params: reconstructedParams,
          prototype_data: true,
          session_id: typeof d.sessionId === 'string' ? d.sessionId : 'cloud',
          language: d.language === 'en' ? 'en' : 'hi',
          persona: d.persona === 'hm' ? 'hm' : 'teacher',
          timestamp:
            typeof d.clientTimestamp === 'string'
              ? d.clientTimestamp
              : new Date().toISOString(),
          source: 'cloud',
        };
      });
      onEvents(mapped.reverse());
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped.message : String(wrapped));
      }
    }
  );
}

// Keep unused BilingualText import clean if omitted
export type { BilingualText, ThemeItem, WeekPlan };
