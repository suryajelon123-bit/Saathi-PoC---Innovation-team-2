/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Run with Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'delete' | 'get' | 'list';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

const VALID_BASE = {
  event: 'tile_tapped',
  sessionId: 'sess_abc123',
  language: 'hi',
  persona: 'teacher',
  prototypeData: true,
  clientTimestamp: '2026-11-27T10:00:00.000Z',
  createdAt: 'SERVER_TIMESTAMP',
};

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow field injection on telemetry create',
    operation: 'create',
    path: 'telemetry_events/ev_1',
    auth: null,
    payload: { ...VALID_BASE, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unauthenticated list on telemetry_events',
    operation: 'list',
    path: 'telemetry_events',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email spoofing with email_verified false',
    operation: 'list',
    path: 'telemetry_events',
    auth: { uid: 'spoof1', email: 'suryaaru918@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-admin verified user listing telemetry_events',
    operation: 'list',
    path: 'telemetry_events',
    auth: { uid: 'user2', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Document ID poisoning exceeding 128 chars',
    operation: 'create',
    path: `telemetry_events/${'a'.repeat(140)}`,
    auth: null,
    payload: VALID_BASE,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Client-forged createdAt instead of request.time',
    operation: 'create',
    path: 'telemetry_events/ev_6',
    auth: null,
    payload: { ...VALID_BASE, createdAt: new Date('2020-01-01T00:00:00Z') },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Oversized themeId resource poisoning',
    operation: 'create',
    path: 'telemetry_events/ev_7',
    auth: null,
    payload: { ...VALID_BASE, themeId: 'x'.repeat(120) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid language enum',
    operation: 'create',
    path: 'telemetry_events/ev_8',
    auth: null,
    payload: { ...VALID_BASE, language: 'fr' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Invalid persona enum',
    operation: 'create',
    path: 'telemetry_events/ev_9',
    auth: null,
    payload: { ...VALID_BASE, persona: 'superadmin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Out of bounds week number',
    operation: 'create',
    path: 'telemetry_events/ev_10',
    auth: null,
    payload: { ...VALID_BASE, week: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Tampering update on immutable telemetry event',
    operation: 'update',
    path: 'telemetry_events/ev_1',
    auth: { uid: 'admin1', email: 'suryaaru918@gmail.com', email_verified: true },
    payload: { ...VALID_BASE, event: 'tampered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-assignment of admin document',
    operation: 'create',
    path: 'admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];
