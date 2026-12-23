# Security Specification — Ruang Santri Firestore Rules

## 1. Data Invariants
- All user data lives strictly under `/users/{userId}/...` (`profile`, `notes`, `gallery`, `schedules`, `quotes`).
- Every document requires `ownerId == request.auth.uid && request.auth.uid == userId`.
- Document IDs must satisfy `^[a-zA-Z0-9_\-]+$` with length <= 128.
- No PII (`email`, `phone`, `address`) is stored in Firestore collections.
- No base64 binary blobs are stored in Firestore; uploaded photos reside in IndexedDB locally, and URLs are capped at 500 characters.
- All timestamps (`createdAt`, `updatedAt`) are enforced to equal `request.time`.
- `ownerId` and `createdAt` are strictly immutable on update.
- Writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-user read**: User B attempts `get /users/userA/notes/note_1`.
2. **Cross-user list**: User B attempts `list /users/userA/notes`.
3. **Spoofed ownerId on create**: User A creates `/users/userA/notes/n1` with `ownerId: "userB"`.
4. **Shadow/ghost field on create**: User A creates `/users/userA/notes/n1` with extra key `isAdmin: true`.
5. **Shadow/ghost field on update**: User A updates `/users/userA/notes/n1` adding `verified: true`.
6. **Unverified email write**: User A with `email_verified: false` writes `/users/userA/profile/main`.
7. **ID poisoning**: User A creates `/users/userA/notes/${"a".repeat(200)}`.
8. **Body size overflow (DoW)**: User A writes `note.body` of length 25000 (> 12000).
9. **Client-forged timestamp**: User A creates note with `createdAt` set to a past client timestamp != `request.time`.
10. **Immutable createdAt tampering**: User A updates note changing `createdAt`.
11. **Invalid enum category**: User A creates note with `category: "hacker_script"`.
12. **Invalid schedule time format**: User A creates schedule with `time: "25:99pm"` failing `^\d{2}:\d{2}$`.
