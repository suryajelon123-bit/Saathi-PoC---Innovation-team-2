import type { Lang } from '../data';
import { logEvent } from './telemetry';

export type VoicePlaybackState = 'idle' | 'loading' | 'playing' | 'paused';

interface VoiceStatusSnapshot {
  state: VoicePlaybackState;
  label: string;
  source: 'gemini' | 'speechSynthesis' | null;
  noVoiceHint: boolean;
}

type Listener = (snapshot: VoiceStatusSnapshot) => void;

const IDB_NAME = 'saathi_voice_db';
const IDB_STORE = 'tts_clips';
const memoryCache = new Map<string, string>(); // hash -> data:audio/wav;base64,...

let currentAudio: HTMLAudioElement | null = null;
let currentUtterance: SpeechSynthesisUtterance | null = null;
let playbackIdCounter = 0;

let snapshot: VoiceStatusSnapshot = {
  state: 'idle',
  label: '',
  source: null,
  noVoiceHint: false,
};

const listeners = new Set<Listener>();

function emit(next: Partial<VoiceStatusSnapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((fn) => fn(snapshot));
}

export function subscribeVoiceStatus(listener: Listener): () => void {
  listeners.add(listener);
  listener(snapshot);
  return () => {
    listeners.delete(listener);
  };
}

export function isLowDataConnection(): boolean {
  const nav = navigator as unknown as {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (!conn) return false;
  return Boolean(conn.saveData) || conn.effectiveType === '2g' || conn.effectiveType === 'slow-2g';
}

function hashText(lang: Lang, text: string): string {
  const input = `${lang}::${text.trim().slice(0, 380)}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(36)}`;
}

let voiceDbPromise: Promise<IDBDatabase | null> | null = null;

function openVoiceDb(): Promise<IDBDatabase | null> {
  if (voiceDbPromise) return voiceDbPromise;
  voiceDbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          voiceDbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        voiceDbPromise = null;
        resolve(null);
      };
    } catch {
      voiceDbPromise = null;
      resolve(null);
    }
  });
  return voiceDbPromise;
}

async function readIdbClip(key: string): Promise<string | null> {
  if (memoryCache.has(key)) return memoryCache.get(key) ?? null;
  const db = await openVoiceDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => {
        const val = typeof req.result === 'string' ? req.result : null;
        if (val) memoryCache.set(key, val);
        resolve(val);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbClip(key: string, dataUrl: string): Promise<void> {
  if (memoryCache.size >= 40) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }
  memoryCache.set(key, dataUrl);
  const db = await openVoiceDb();
  if (!db) return;
  try {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(dataUrl, key);
  } catch {
    // ignore storage errors
  }
}

/**
 * Strictly picks hi-IN first, then en-IN. NEVER picks en-US or en-GB.
 * Returns null if no Indian voice is installed on the device.
 */
function pickIndianVoice(lang: Lang): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const isForbidden = (v: SpeechSynthesisVoice) => {
    const tag = v.lang.toLowerCase().replace('_', '-');
    return tag.startsWith('en-us') || tag.startsWith('en-gb');
  };

  const allowed = voices.filter((v) => !isForbidden(v));
  const hiIn = allowed.find((v) => v.lang.toLowerCase().replace('_', '-') === 'hi-in');
  const enIn = allowed.find((v) => v.lang.toLowerCase().replace('_', '-') === 'en-in');
  const anyHi = allowed.find((v) => v.lang.toLowerCase().startsWith('hi'));
  const anyIn = allowed.find(
    (v) => v.lang.toLowerCase().includes('-in') || v.name.toLowerCase().includes('india')
  );

  if (lang === 'en') {
    return enIn || hiIn || anyIn || anyHi || null;
  }
  return hiIn || enIn || anyHi || anyIn || null;
}

function stopInternal(resetState = true) {
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  currentUtterance = null;
  if (resetState) {
    emit({ state: 'idle', label: '', source: null });
  }
}

export function stopSpeaking(): void {
  playbackIdCounter += 1;
  stopInternal(true);
}

export function dismissNoVoiceHint(): void {
  emit({ noVoiceHint: false });
}

export function pauseOrResumeSpeaking(): void {
  if (snapshot.source === 'gemini' && currentAudio) {
    if (currentAudio.paused) {
      currentAudio.play().catch(() => {});
      emit({ state: 'playing' });
    } else {
      currentAudio.pause();
      emit({ state: 'paused' });
    }
    return;
  }

  if (snapshot.source === 'speechSynthesis' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      emit({ state: 'playing' });
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      emit({ state: 'paused' });
    }
  }
}

function playWithSpeechSynthesis(text: string, lang: Lang, runId: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    emit({ state: 'idle', label: '', source: null, noVoiceHint: true });
    return;
  }

  const startUtterance = () => {
    if (runId !== playbackIdCounter) return;
    const chosenVoice = pickIndianVoice(lang);
    if (!chosenVoice) {
      // No suitable hi-IN / en-IN voice installed -> do not use en-US/en-GB; show gentle install hint
      emit({ state: 'idle', label: '', source: null, noVoiceHint: true });
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = chosenVoice;
    utterance.lang = chosenVoice.lang;
    utterance.rate = 0.9;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (runId !== playbackIdCounter) return;
      emit({ state: 'playing', source: 'speechSynthesis', noVoiceHint: false });
    };
    utterance.onend = () => {
      if (runId !== playbackIdCounter) return;
      emit({ state: 'idle', label: '', source: null });
    };
    utterance.onerror = () => {
      if (runId !== playbackIdCounter) return;
      emit({ state: 'idle', label: '', source: null });
    };

    currentUtterance = utterance;
    emit({ state: 'playing', source: 'speechSynthesis', noVoiceHint: false });
    window.speechSynthesis.speak(utterance);
  };

  if (window.speechSynthesis.getVoices().length === 0) {
    const onVoices = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
      startUtterance();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onVoices);
    setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoices);
      if (runId === playbackIdCounter && !currentUtterance) {
        startUtterance();
      }
    }, 250);
  } else {
    startUtterance();
  }
}

export async function speakText(text: string, lang: Lang): Promise<void> {
  const clean = text.trim();
  if (!clean) return;

  const runId = ++playbackIdCounter;
  stopInternal(false);

  const preview = clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
  emit({ state: 'loading', label: preview, source: null, noVoiceHint: false });

  const key = hashText(lang, clean);
  const cachedDataUrl = await readIdbClip(key);

  if (cachedDataUrl) {
    logEvent('audio_cache_hit', { lang }, lang);
    try {
      await playWavDataUrl(cachedDataUrl, runId);
      return;
    } catch {
      // fall through
    }
  }

  // Respect Save-Data / 2G or offline by trying Indian speechSynthesis directly
  if (typeof navigator !== 'undefined' && navigator.onLine && !isLowDataConnection()) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, lang }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (runId !== playbackIdCounter) return;

      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          await writeIdbClip(key, dataUrl);
          await playWavDataUrl(dataUrl, runId);
          return;
        }
      }
    } catch {
      // Fall back to Indian speechSynthesis below
    }
  }

  if (runId !== playbackIdCounter) return;
  playWithSpeechSynthesis(clean, lang, runId);
}

async function playWavDataUrl(dataUrl: string, runId: number): Promise<void> {
  return new Promise((resolve, reject) => {
    if (runId !== playbackIdCounter) {
      resolve();
      return;
    }
    const audio = new Audio(dataUrl);
    audio.playbackRate = 0.9;
    currentAudio = audio;

    const cleanupAudio = () => {
      audio.onplay = null;
      audio.onended = null;
      audio.onerror = null;
      if (currentAudio === audio) {
        currentAudio = null;
      }
    };

    audio.onplay = () => {
      if (runId !== playbackIdCounter) return;
      emit({ state: 'playing', source: 'gemini', noVoiceHint: false });
    };
    audio.onended = () => {
      cleanupAudio();
      if (runId !== playbackIdCounter) return;
      emit({ state: 'idle', label: '', source: null });
      resolve();
    };
    audio.onerror = () => {
      cleanupAudio();
      if (runId !== playbackIdCounter) return;
      reject(new Error('Audio playback failed'));
    };

    audio.play().catch((err) => {
      cleanupAudio();
      reject(err);
    });
  });
}
