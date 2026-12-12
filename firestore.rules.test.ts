/**
 * Payload-First Security TDD Test Suite for firestore.rules
 * Verifies all 12 Dirty Dozen attack payloads are rejected with PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    path: '/users/alice',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    path: '/users/alice',
    operation: 'get',
    auth: { uid: 'bob', email: 'bob@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    path: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: false },
    payload: { uid: 'alice', displayName: 'Alice', email: 'alice@example.com', theme: 'dark' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection (isAdmin)',
    path: '/users/alice',
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { uid: 'alice', displayName: 'Alice', email: 'alice@example.com', theme: 'dark', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on History',
    path: '/users/bob/history/hist_1',
    operation: 'create',
    auth: { uid: 'bob', email: 'bob@example.com', email_verified: true },
    payload: { ownerId: 'alice', toolId: 'pdf-reader', toolName: 'PDF Reader', category: 'pdf', summary: 'Opened doc' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned History Write (No Parent User Doc)',
    path: '/users/ghost/history/hist_1',
    operation: 'create',
    auth: { uid: 'ghost', email: 'ghost@example.com', email_verified: true },
    payload: { ownerId: 'ghost', toolId: 'pdf-reader', toolName: 'PDF Reader', category: 'pdf', summary: 'Opened doc' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Forged Timestamp on History',
    path: '/users/alice/history/hist_2',
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { ownerId: 'alice', toolId: 'json-formatter', toolName: 'JSON Formatter', category: 'dev', summary: 'Formatted', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Path Variable ID Poisoning',
    path: '/users/alice/history/' + 'x'.repeat(200),
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { ownerId: 'alice', toolId: 'pdf-reader', toolName: 'PDF Reader', category: 'pdf', summary: 'Test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized Message Payload (Denial of Wallet)',
    path: '/contactMessages/msg_big',
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { ownerId: 'alice', name: 'Alice', email: 'alice@example.com', message: 'A'.repeat(5000), status: 'open' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable createdAt Field Tampering',
    path: '/users/alice',
    operation: 'update',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { createdAt: '2019-01-01T00:00:00Z', theme: 'light' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Contact Status Forging on Create',
    path: '/contactMessages/msg_forge',
    operation: 'create',
    auth: { uid: 'alice', email: 'alice@example.com', email_verified: true },
    payload: { ownerId: 'alice', name: 'Alice', email: 'alice@example.com', message: 'Hello support team', status: 'resolved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unscoped Contact Messages Collection List',
    path: '/contactMessages',
    operation: 'list',
    auth: { uid: 'bob', email: 'bob@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
