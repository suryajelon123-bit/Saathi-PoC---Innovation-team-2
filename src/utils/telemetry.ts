import type { BilingualText, Lang, Persona, ThemeItem, WeekPlan } from '../data';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { logAppEvent } from './analytics';

const QUEUE_KEY = 'saathi_telemetry_queue';
const PENDING_QUEUE_KEY = 'saathi_telemetry_pending';
const SESSION_KEY = 'saathi_session_id';
const INSTANCE_KEY = 'saathi_instance_id';

export interface TelemetryEvent {
  id: string;
  event: string;
  params: Record<string, string | number | boolean | undefined>;
  prototype_data: true;
  session_id: string;
  instance_id: string;
  language: Lang;
  persona: Persona;
  timestamp: string;
  source?: 'local' | 'cloud';
}

export interface SessionInstance {
  id: string;
  name: string;
  defaultLang: Lang;
  notes?: string;
  active: boolean;
  createdByUid: string;
  createdAt: string;
}

let activePersona: Persona = 'teacher';

export function setTelemetryPersona(persona: Persona): void {
  activePersona = persona;
}

function sanitizeInstanceId(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return cleaned.length >= 2 ? cleaned : null;
}

export function setTelemetryInstanceId(raw: string | null | undefined): string {
  const safe = sanitizeInstanceId(raw) || 'default';
  try {
    const prev = sessionStorage.getItem(INSTANCE_KEY);
    if (prev && prev !== safe) {
      sessionStorage.removeItem(SESSION_KEY);
    }
    sessionStorage.setItem(INSTANCE_KEY, safe);
  } catch {
    // ignore storage errors
  }
  return safe;
}

export function getTelemetryInstanceId(): string {
  if (typeof window !== 'undefined') {
    try {
      const fromUrl = sanitizeInstanceId(new URLSearchParams(window.location.search).get('s'));
      if (fromUrl) {
        try {
          sessionStorage.setItem(INSTANCE_KEY, fromUrl);
        } catch {
          // ignore
        }
        return fromUrl;
      }
    } catch {
      // ignore
    }
  }
  try {
    const fromSession = sanitizeInstanceId(sessionStorage.getItem(INSTANCE_KEY));
    if (fromSession) return fromSession;
  } catch {
    // ignore
  }
  return 'default';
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
    localStorage.removeItem(PENDING_QUEUE_KEY);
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
    instanceId: sanitizeInstanceId(entry.instance_id) || 'default',
    language: entry.language === 'en' ? 'en' : 'hi',
    persona: entry.persona === 'hm' ? 'hm' : 'teacher',
    prototypeData: true,
    clientTimestamp: entry.timestamp.slice(0, 40),
    createdAt: serverTimestamp(),
  };

  const initialLang =
    p.initial_language === 'hi' || p.initial_language === 'en' ? p.initial_language : undefined;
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

  const elementId = clampString(p.element_id, 80);
  if (elementId) payload.elementId = elementId;

  const xPct = clampInt(p.x_pct, 0, 100);
  if (xPct !== undefined) payload.xPct = xPct;

  const yPct = clampInt(p.y_pct, 0, 100);
  if (yPct !== undefined) payload.yPct = yPct;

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
  const instanceId = getTelemetryInstanceId();
  const entry: TelemetryEvent = {
    id: safeId,
    event: sanitizeEventName(eventName),
    params,
    prototype_data: true,
    session_id: getSessionId(),
    instance_id: instanceId,
    language,
    persona: personaOverride ?? activePersona,
    timestamp: new Date().toISOString(),
  };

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
    instance_id: entry.instance_id,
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
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(500));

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
        if (d.elementId !== undefined) reconstructedParams.element_id = String(d.elementId);
        if (d.xPct !== undefined) reconstructedParams.x_pct = Number(d.xPct);
        if (d.yPct !== undefined) reconstructedParams.y_pct = Number(d.yPct);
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

        let timestamp = new Date().toISOString();
        if (typeof d.clientTimestamp === 'string') {
          timestamp = d.clientTimestamp;
        } else if (
          d.createdAt &&
          typeof (d.createdAt as { toDate?: () => Date }).toDate === 'function'
        ) {
          timestamp = (d.createdAt as { toDate: () => Date }).toDate().toISOString();
        }

        return {
          id: docSnap.id,
          event: typeof d.event === 'string' ? d.event : 'unknown',
          params: reconstructedParams,
          prototype_data: true,
          session_id: typeof d.sessionId === 'string' ? d.sessionId : 'cloud',
          instance_id: typeof d.instanceId === 'string' ? d.instanceId : 'default',
          language: d.language === 'en' ? 'en' : 'hi',
          persona: d.persona === 'hm' ? 'hm' : 'teacher',
          timestamp,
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

function mapTelemetrySnapshotDocs(
  docs: { id: string; data: () => unknown }[]
): TelemetryEvent[] {
  return docs.map((docSnap) => {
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
    if (d.elementId !== undefined) reconstructedParams.element_id = String(d.elementId);
    if (d.xPct !== undefined) reconstructedParams.x_pct = Number(d.xPct);
    if (d.yPct !== undefined) reconstructedParams.y_pct = Number(d.yPct);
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

    let timestamp = new Date().toISOString();
    if (typeof d.clientTimestamp === 'string') {
      timestamp = d.clientTimestamp;
    } else if (
      d.createdAt &&
      typeof (d.createdAt as { toDate?: () => Date }).toDate === 'function'
    ) {
      timestamp = (d.createdAt as { toDate: () => Date }).toDate().toISOString();
    }

    return {
      id: docSnap.id,
      event: typeof d.event === 'string' ? d.event : 'unknown',
      params: reconstructedParams,
      prototype_data: true,
      session_id: typeof d.sessionId === 'string' ? d.sessionId : 'cloud',
      instance_id: typeof d.instanceId === 'string' ? d.instanceId : 'default',
      language: d.language === 'en' ? 'en' : 'hi',
      persona: d.persona === 'hm' ? 'hm' : 'teacher',
      timestamp,
      source: 'cloud',
    };
  });
}

export function subscribeInstanceTelemetry(
  instanceId: string,
  onEvents: (events: TelemetryEvent[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'telemetry_events';
  const q = query(collection(db, path), where('instanceId', '==', instanceId), limit(500));

  return onSnapshot(
    q,
    (snapshot) => {
      const mapped = mapTelemetrySnapshotDocs(snapshot.docs).sort((a, b) =>
        a.timestamp.localeCompare(b.timestamp)
      );
      onEvents(mapped);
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

export function subscribeSessionInstances(
  onInstances: (instances: SessionInstance[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'session_instances';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: SessionInstance[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        let createdAt = new Date().toISOString();
        if (
          d.createdAt &&
          typeof (d.createdAt as { toDate?: () => Date }).toDate === 'function'
        ) {
          createdAt = (d.createdAt as { toDate: () => Date }).toDate().toISOString();
        }
        return {
          id: docSnap.id,
          name: typeof d.name === 'string' ? d.name : docSnap.id,
          defaultLang: d.defaultLang === 'hi' ? 'hi' : 'en',
          notes: typeof d.notes === 'string' ? d.notes : undefined,
          active: d.active !== false,
          createdByUid: typeof d.createdByUid === 'string' ? d.createdByUid : '',
          createdAt,
        };
      });
      onInstances(rows);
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

export async function createSessionInstance(input: {
  name: string;
  defaultLang: Lang;
  notes?: string;
}): Promise<SessionInstance> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Admin sign-in is required to create a session instance.');
  }
  const cleanName = input.name.trim().slice(0, 80);
  if (!cleanName) {
    throw new Error('Instance name cannot be empty.');
  }
  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24);
  const id = `inst_${slug || 'cohort'}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `session_instances/${id}`;

  const payload: Record<string, unknown> = {
    name: cleanName,
    defaultLang: input.defaultLang === 'hi' ? 'hi' : 'en',
    active: true,
    createdByUid: uid,
    createdAt: serverTimestamp(),
  };
  const cleanNotes = input.notes?.trim().slice(0, 200);
  if (cleanNotes) {
    payload.notes = cleanNotes;
  }

  try {
    await setDoc(doc(db, 'session_instances', id), payload);
    return {
      id,
      name: cleanName,
      defaultLang: input.defaultLang === 'hi' ? 'hi' : 'en',
      notes: cleanNotes,
      active: true,
      createdByUid: uid,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resetCloudTelemetry(instanceId?: string): Promise<number> {
  const colRef = collection(db, 'telemetry_events');
  let deletedCount = 0;
  try {
    while (true) {
      const q = instanceId
        ? query(colRef, where('instanceId', '==', instanceId), limit(400))
        : query(colRef, limit(400));
      const snap = await getDocs(q);
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
      deletedCount += snap.size;
      if (snap.size < 400) break;
    }
    if (!instanceId) {
      clearTelemetryQueue();
    }
    return deletedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'telemetry_events');
  }
}

export async function deleteSessionInstance(
  instanceId: string,
  alsoDeleteEvents = true
): Promise<number> {
  const path = `session_instances/${instanceId}`;
  let purgedEvents = 0;
  try {
    if (alsoDeleteEvents) {
      purgedEvents = await resetCloudTelemetry(instanceId);
    }
    await deleteDoc(doc(db, 'session_instances', instanceId));
    return purgedEvents;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Keep unused BilingualText import clean if omitted
export type { BilingualText, ThemeItem, WeekPlan };
