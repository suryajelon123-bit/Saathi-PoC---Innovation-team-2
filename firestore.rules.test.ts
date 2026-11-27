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
  instanceId: 'inst_pilot_1',
  language: 'en',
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
    auth: { uid: 'spoof1', email: 'suryajelon@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Non-admin verified user listing session_instances',
    operation: 'list',
    path: 'session_instances',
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
    name: 'Oversized elementId resource poisoning',
    operation: 'create',
    path: 'telemetry_events/ev_7',
    auth: null,
    payload: { ...VALID_BASE, elementId: 'x'.repeat(120) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Out-of-bounds heatmap xPct coordinate',
    operation: 'create',
    path: 'telemetry_events/ev_8',
    auth: null,
    payload: { ...VALID_BASE, xPct: 250, yPct: 40 },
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
    name: 'Unauthorized telemetry reset delete by non-admin',
    operation: 'delete',
    path: 'telemetry_events/ev_1',
    auth: { uid: 'user2', email: 'other@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Tampering update on immutable telemetry event',
    operation: 'update',
    path: 'telemetry_events/ev_1',
    auth: { uid: 'admin1', email: 'suryajelon@gmail.com', email_verified: true },
    payload: { ...VALID_BASE, event: 'tampered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Privilege escalation / owner spoofing on session_instances',
    operation: 'create',
    path: 'session_instances/inst_spoof',
    auth: { uid: 'user2', email: 'other@example.com', email_verified: true },
    payload: {
      name: 'Spoofed',
      defaultLang: 'en',
      active: true,
      createdByUid: 'admin1',
      createdAt: 'SERVER_TIMESTAMP',
    },
    expected: 'PERMISSION_DENIED',
  },
];
