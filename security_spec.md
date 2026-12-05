# Security Specification — Govt Employee Tax Calculator

## 1. Core Data Invariants

1. **UID Ownership & PII Isolation**: Every private document (`users/{userId}`, `employeeProfiles/{userId}`, `salaryRecords`, `taxCalculations`, `npsRecords`, `leaveRecords`, `serviceHistory`, `documents`) belongs strictly to its authenticated, email-verified owner (`request.auth.uid`). No non-admin user may read, list, create, modify, or delete another employee's PII or records.
2. **Immutable Identity & Anti-Escalation**: A registered employee's `uid`, `email`, `role`, and `createdAt` fields are strictly immutable on client updates. During self-registration (`users/{userId}` create), `role` MUST equal `'employee'`. Super Admin privileges cannot be self-assigned via client registration or profile update.
3. **Trusted Admin Authority**: Only verified Super Admins (`request.auth.token.email_verified == true` and either the bootstrapped owner email or presence in `/admins/{uid}`) can publish/edit `governmentOrders`, `taxRules`, `notifications`, or manage `/admins/{uid}`.
4. **Verified-Only Public Reads**: Public/employee reads of `governmentOrders`, `taxRules`, and `notifications` are rule-enforced at `allow get` and `allow list` to expose only verified/published/active documents (`verificationStatus == 'verified'`, `isPublished == true`, `isActive == true`).
5. **Temporal Integrity & Bounded Payloads**: `createdAt` and `updatedAt` MUST match `request.time`. All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars) and every string field enforces explicit `.size()` bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Privilege Escalation on Create**: `POST /users/{uid}` with `{"role": "super_admin", ...}`.
2. **Privilege Escalation on Update**: `PATCH /users/{uid}` changing `role` from `"employee"` to `"super_admin"`.
3. **Shadow Field Injection**: `PATCH /users/{uid}` adding undeclared field `{"isVerified": true, "name": "Test"}`.
4. **Cross-User PII Read**: Authenticated User B attempting `GET /users/{userA_uid}`.
5. **User Enumeration**: Authenticated non-admin attempting `LIST /users`.
6. **Unverified Email Write**: Token with `email_verified: false` attempting `POST /users/{uid}` or admin write with spoofed owner email.
7. **Owner Spoofing on Private Record**: User A creating `/taxCalculations/{id}` with `{"uid": "userB_uid", ...}`.
8. **Timestamp Forgery**: Creating `/users/{uid}` with a backdated client timestamp (`createdAt != request.time`).
9. **Denial-of-Wallet Oversized String**: Updating `/users/{uid}` with `schoolOrOffice` of 5,000 characters (> 160 max).
10. **Path ID Poisoning**: Creating `/taxCalculations/../../../bad..id` or a 300-character document ID.
11. **Unauthorized Tax Rule Tampering**: Regular employee attempting `POST /taxRules/fy2026-27-new`.
12. **Unfiltered Draft Scraping**: Regular employee running `LIST /governmentOrders` without `where('verificationStatus', '==', 'verified')` to read admin drafts.
