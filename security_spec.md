# RENTORIA Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **No Owner Portal / No Owner Access**: Only `client` and `admin` roles exist. Property documents never expose owner PII or allow owner self-registration.
2. **PII Isolation (`clients/{clientId}`)**: Client documents contain `email`, `phone`, and `fullName`. Only the authenticated verified owner (`request.auth.uid == clientId`) or an administrator may `get`, `create`, or `update` them. Only administrators may `list` all clients.
3. **Strict Request Routing (`bookingRequests/{requestId}`)**: All booking inquiries are readable only by the owning authenticated client (`resource.data.clientUid == request.auth.uid`) or RENTORIA admins. Clients can only `create` with initial status `pending_verification`, `depositStatus == 'pending'`, `balanceStatus == 'pending'`, and cannot spoof `clientUid`.
4. **Centralized Messaging (`bookingRequests/{requestId}/messages/{messageId}`)**: Master Gate reads parent `bookingRequests/{requestId}`. Only admins or the owning client of that parent request can read or append messages. Clients cannot forge `senderRole: 'admin'`.
5. **Property Integrity (`properties/{propertyId}`)**: Publicly readable (`get`, `list`) only for catalog browsing; mutations (`create`, `update`, `delete`) are restricted strictly to verified RENTORIA administrators (`isAdmin()`).
6. **Temporal Integrity & Path Hardening**: Every document ID matches `^[a-zA-Z0-9_\-]+$` (`<= 128` chars) and every `createdAt` / `updatedAt` matches `request.time`.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated property creation**: `{ title: "Fake Villa", country: "FR", ... }` by `auth = null` -> DENIED.
2. **Client self-promotion in profile**: `clients/u1` with extra ghost field `{ isAdmin: true, role: "admin" }` -> DENIED by `hasOnly`.
3. **Cross-client PII read**: `get(/clients/u2)` as `u1` -> DENIED.
4. **Blanket list on bookingRequests**: `list(/bookingRequests)` as `u1` without `clientUid == u1` filter -> DENIED.
5. **Client skipping booking status**: `create(/bookingRequests/b1)` with `status: "confirmed"` -> DENIED.
6. **Client spoofing another clientUid**: `create(/bookingRequests/b1)` as `u1` with `clientUid: "u2"` -> DENIED.
7. **Shadow field on bookingRequest**: `create(/bookingRequests/b1)` with extra key `paymentBypassed: true` -> DENIED.
8. **Client forging admin message**: `create(/bookingRequests/b1/messages/m1)` as `u1` with `senderRole: "admin"` -> DENIED.
9. **Unauthorized user reading private message thread**: `get(/bookingRequests/b1/messages/m1)` as `u2` when `b1.clientUid == "u1"` -> DENIED.
10. **ID Poisoning**: `create(/bookingRequests/invalid$id/../hack)` -> DENIED by `isValidId`.
11. **Denial of Wallet oversized string**: `create(/bookingRequests/b1)` with `initialMessage` > 2000 chars -> DENIED.
12. **Timestamp tampering**: `create(/bookingRequests/b1)` with backdated `createdAt` (`!= request.time`) -> DENIED.
