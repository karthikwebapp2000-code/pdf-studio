# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **User Profile PII Isolation**: `/users/{userId}` holds user PII (`email`, `displayName`) and is readable and writable **only** by `request.auth.uid == userId` with a verified email token (`request.auth.token.email_verified == true`). No blanket `isSignedIn()` reads or list queries are permitted.
2. **History Relational Ownership (Master Gate)**: A history entry at `/users/{userId}/history/{historyId}` can only be created if the parent `/users/{userId}` document exists, `request.auth.uid == userId`, `incoming().ownerId == request.auth.uid`, and `incoming().createdAt == request.time`.
3. **Immutable Timestamps & Identity**: `createdAt`, `uid`, and `ownerId` are immutable after creation. All server timestamps must strictly equal `request.time`.
4. **Contact Message Integrity**: `/contactMessages/{messageId}` requires verified auth, strict `ownerId == request.auth.uid`, initial `status == 'open'`, bounded field lengths, and strict `hasOnly()` key enforcement to prevent shadow fields or status forging.
5. **Path Variable Hardening**: Every single-document target path ID (`userId`, `historyId`, `messageId`) must satisfy `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Profile Read**: Guest attempts `get /users/alice`. -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: Signed-in `bob` attempts `get /users/alice`. -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: Signed-in `alice` with `email_verified: false` attempts `create /users/alice`. -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Profile**: `alice` sends `{ uid: "alice", displayName: "Alice", email: "a@b.com", theme: "dark", isAdmin: true, createdAt, updatedAt }`. -> `PERMISSION_DENIED` (blocked by `hasOnly`).
5. **Identity Spoofing on History**: `bob` tries to create `/users/bob/history/h1` with `ownerId: "alice"`. -> `PERMISSION_DENIED`.
6. **Orphaned History Write**: `alice` tries to create `/users/alice/history/h1` before `/users/alice` exists. -> `PERMISSION_DENIED` (blocked by Master Gate `exists`).
7. **Forged Timestamp on History**: `alice` creates history with a client-forged past `createdAt`. -> `PERMISSION_DENIED` (`createdAt == request.time` fails).
8. **ID Poisoning Attack**: `alice` creates `/users/alice/history/` with a 200-char junk ID containing spaces/dots. -> `PERMISSION_DENIED` (`isValidId` fails).
9. **Denial-of-Wallet Oversized String**: `alice` submits a 50KB `summary` string in history or 10KB `message` in contact. -> `PERMISSION_DENIED` (size guard fails).
10. **Immutable Field Tampering**: `alice` updates `/users/alice` trying to change `createdAt` or `uid`. -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(...)` fails).
11. **Contact Status Forging**: `alice` creates `/contactMessages/m1` with `status: "resolved"`. -> `PERMISSION_DENIED` (create requires `status == 'open'`).
12. **Blanket Contact List Scraping**: Non-admin `bob` queries all `/contactMessages` without `where('ownerId', '==', 'bob')`. -> `PERMISSION_DENIED` (`allow list` requires `resource.data.ownerId == request.auth.uid || isAdmin()`).
