import {
  getAnalytics,
  isSupported,
  logEvent as firebaseLogEvent,
  type Analytics,
} from 'firebase/analytics';
import { app, hasMeasurementId } from '../firebase';

export { hasMeasurementId };

let analyticsInstance: Analytics | null = null;
let analyticsInitPromise: Promise<Analytics | null> | null = null;

export function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (!hasMeasurementId || typeof window === 'undefined') {
    return Promise.resolve(null);
  }
  if (analyticsInstance) {
    return Promise.resolve(analyticsInstance);
  }
  if (!analyticsInitPromise) {
    analyticsInitPromise = isSupported()
      .then((supported) => {
        if (!supported) return null;
        analyticsInstance = getAnalytics(app);
        return analyticsInstance;
      })
      .catch(() => null);
  }
  return analyticsInitPromise;
}

/**
 * Logs an analytics event to Firebase Analytics (using `firebase/analytics` logEvent)
 * initialized with `firebase-applet-config.json`. Safe when measurementId is empty or
 * browser analytics is unsupported/offline.
 */
export async function logAppEvent(
  eventName: string,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<void> {
  try {
    const analytics = await getFirebaseAnalytics();
    if (!analytics) return;

    const cleanParams: Record<string, string | number | boolean> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        cleanParams[key] = value;
      }
    }

    firebaseLogEvent(analytics, eventName, cleanParams);
  } catch {
    // Never let analytics failure interrupt teacher/HM UX
  }
}

void getFirebaseAnalytics();
