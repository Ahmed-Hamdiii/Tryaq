# Production implementation requirements — Pharmacy verification

The current application is a static HTML/CSS/JavaScript demo. The controls below are a required backend implementation plan, not functionality supplied by this repository. Do not use browser state, a client-side role flag, a hidden route, or a file input as a security boundary.

## Suggested relational model

- `users(id, email_normalized UNIQUE, password_hash, role, created_at, disabled_at)`
- `pharmacies(id, owner_user_id FK, name, address, area, latitude, longitude, phone_e164, phone_verified_at, license_number_normalized UNIQUE, pharmacist_name, professional_registration_number, status CHECK pending|verified|rejected|suspended, rejection_reason, created_at, updated_at)`
- `pharmacy_documents(id, pharmacy_id FK, document_type, object_key UNIQUE, original_filename, content_type, byte_size, uploaded_at, reviewed_at)`
- `verification_events(id, pharmacy_id FK, actor_admin_id FK, old_status, new_status, reason, independent_check_reference, created_at)`
- `phone_otp_challenges(id, user_id FK, phone_e164, code_hash, expires_at, attempts, consumed_at)`

Enforce uniqueness in the database for normalized license numbers and account emails. Normalize phone numbers to E.164. Never store OTPs or passwords in plaintext.

## Required API behavior

- `POST /auth/phone-otp` — rate-limited OTP request through an SMS provider; store only a short-lived OTP hash, attempt count and expiry server-side.
- `POST /auth/phone-otp/verify` — verify once, consume challenge, bind verified phone to the authenticated registration session.
- `POST /pharmacies` — authenticated registration; validate every field server-side; create status `pending`; upload document bytes to private object storage; never create a public pharmacy listing here.
- `GET /admin/pharmacy-applications` — admin-only queue.
- `GET /admin/pharmacy-applications/:id/documents/:documentId` — admin-only, short-lived signed download URL after authorization.
- `POST /admin/pharmacy-applications/:id/decision` — admin-only approve/reject; require rejection reason; approval requires an independently checked authority/reference and reviewer identity.
- `POST /admin/pharmacies/:id/suspend` and `/reactivate` — admin-only state transitions with reason.
- Pharmacy inventory, publication, order acceptance and all public search queries must enforce `status = 'verified'` in the server/database query or service layer.

## Authorization and operational controls

1. Use server-managed sessions or short-lived access tokens with secure, HttpOnly, SameSite cookies; hash passwords with Argon2id or bcrypt and support MFA for administrators.
2. Derive role and pharmacy identity from the authenticated server-side principal. Never trust `role`, `pharmacyId`, `verified`, or `status` supplied by the browser.
3. Apply authorization middleware to every pharmacy-management and admin endpoint. Re-check status on every write and when creating/accepting orders.
4. Keep license and professional documents in a private bucket with encryption at rest, strict IAM, malware scanning, file-size/type validation, random object keys, and short-lived signed URLs. Do not expose bucket paths or public URLs.
5. Independently verify license number, pharmacy identity, current standing and responsible pharmacist credentials with the appropriate regulator/professional authority. Record the source, timestamp, reviewer and outcome. A document upload is evidence to review, not proof of validity.
6. Write append-only audit events for submissions, document access, approvals, rejections, suspensions, reactivations and failed privileged actions. Restrict audit-log modification and monitor it.
7. Rate-limit OTP, login, registration and admin actions; protect against CSRF, XSS, SQL injection, IDOR, brute force and file-upload attacks. Add backups, retention/deletion policy and security monitoring.
8. Add automated tests proving that pending/rejected/suspended accounts cannot publish inventory, appear in public search, or receive/accept orders, even when requests are sent directly to APIs.

## State transition policy

- `pending` → `verified` only after independent verification; `pending` → `rejected` with a reason.
- `verified` → `suspended` with a reason; `suspended` → `verified` only after an authorized reactivation review.
- `rejected` remains non-operational; resubmission should create a controlled new review/version rather than silently changing the decision.
- All transitions must be atomic, authorized, timestamped and audited.
