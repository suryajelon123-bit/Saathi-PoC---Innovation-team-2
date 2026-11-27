# Saathi Firestore Security Specification

## 1. Data Invariants
1. **No-PII Telemetry Only**: Every document in `/telemetry_events/{eventId}` may only contain strictly bounded analytics fields (`event`, `sessionId`, `language`, `persona`, `prototypeData`, `clientTimestamp`, `createdAt`, plus approved bounded telemetry attributes). Shadow fields (e.g. `email`, `phone`, `isAdmin`, `role`) are rejected via `hasAll` + `hasOnly`.
2. **Append-Only Telemetry Integrity**: Teachers and HMs use Saathi without a login wall and may create strictly validated `telemetry_events` documents (`createdAt == request.time`), but nobody can `update` or `delete` historical telemetry events.
3. **Strict Admin-Only Analytics Reads**: Listing or reading `/telemetry_events/{eventId}` is strictly denied to anonymous/unauthenticated callers and unverified emails. Only verified team admin accounts (`email_verified == true` and bootstrapped admin emails `suryajelon@gmail.com` / `suryaaru918@gmail.com`) can query `/telemetry_events`.
4. **No O(n) List Lookups**: `allow list` never uses `get()` or `exists()`.
5. **Path Variable & Payload Size Hardening**: Document IDs must match `^[a-zA-Z0-9_-]+$` and be `<= 128` chars. All string fields enforce explicit `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow / Ghost Field Injection**: `create /telemetry_events/ev1` with extra `{ isAdmin: true }`.
2. **PII Exfiltration Attempt (Unauthenticated Read)**: `get /telemetry_events/ev1` or `list /telemetry_events` when unauthenticated.
3. **Spoofed Admin Email (Unverified)**: `list /telemetry_events` with `email: 'suryaaru918@gmail.com'` and `email_verified: false`.
4. **Non-Admin Signed-In Scrape**: `list /telemetry_events` with `email: 'random@example.com'` and `email_verified: true`.
5. **ID Poisoning**: `create /telemetry_events/` + 200-char ID or invalid characters (`../admins/uid`).
6. **Client-Forged Server Timestamp**: `create /telemetry_events/ev2` where `createdAt` is a client date instead of `request.time`.
7. **Denial-of-Wallet Oversized String**: `create /telemetry_events/ev3` with `themeId` > 64 chars or `event` > 64 chars.
8. **Invalid Language Enum**: `create /telemetry_events/ev4` with `language: 'fr'`.
9. **Invalid Persona Enum**: `create /telemetry_events/ev5` with `persona: 'superadmin'`.
10. **Out-of-Range Week Number**: `create /telemetry_events/ev6` with `week: 99`.
11. **History Tampering (Update)**: `update /telemetry_events/ev1` modifying `event` or `themeId`.
12. **Privilege Escalation (Write Admin Doc)**: `create /admins/attacker_uid` with `{ role: 'admin' }`.
