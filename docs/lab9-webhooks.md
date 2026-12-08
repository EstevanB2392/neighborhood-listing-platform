# Lab 9 — Signed local webhook and SMS confirmation simulator

Contributor: Ethan Franklin (ethanfranklinca). Branch: feature/telephony-webhooks, based on feature/midterm-integration commit 26e214babf60bf9efa43264ffc4d3300c1f5f06c. Lab 9 is missing in the supplied ZIP; Ethan's all-remote source search also returned no candidates. This implements missing work. Earlier PRs and partial Lab 8 remain separate; no main merge or review is invented.

## Event sequence

```mermaid
sequenceDiagram
 participant F as Fixture driver
 participant W as Webhook route
 participant D as SQLite ledger
 F->>W: Synthetic voice POST and SDK signature
 W->>W: Bound body, verify configured URL and signature
 W->>D: Atomic event claim and consent check
 alt Simulation enabled and fixture consent active
 D->>D: Create one virtual confirmation
 else Disabled or opted out
 D->>D: Record suppression
 end
 W-->>F: Minimal voice TwiML
 F->>W: Retry same CallSid
 W->>D: Read existing claim
 W-->>F: Same XML, no second confirmation
 F->>W: Signed simulated status callback
 W->>D: Correlate MessageSid, preserve terminal status
 W-->>F: Empty Response XML
```

The fixture driver plays the provider role. No inbound telephone call, actual provider log, SMS delivery, recording, public tunnel or paid service is claimed. The simulator provider log and application ledger reconcile identical CallSid/MessageSid identifiers. “Delivered” is a simulated callback state, not carrier delivery.

## Routes and signature boundary

POST /api/telephony/voice, /sms and /status accept application/x-www-form-urlencoded (optional charset parameter). Other explicitly exported methods return 405. JSON is deliberately unsupported (415); this is not a JSON/bodySHA256 adapter. The streaming reader counts actual bytes, rejects bodies over 16 KiB (413), and bounds incomplete reads to five seconds (408). It preserves raw input in memory while decoding, rejects malformed percent/UTF-8 encoding, control characters, duplicate decoded keys, overlong values and too many fields. Required fields are checked after authentication. Full raw bodies are never logged or persisted.

The official Twilio SDK verifies X-Twilio-Signature using the private generated simulator token, exact server-configured callback URL and ALL parsed fields, including unused future fields. A provider's form signature covers decoded form parameters, not a hash of the original percent-encoding bytes. Parsing does not trim values. Duplicate keys are rejected to avoid ambiguous canonicalization. Tests also compare the SDK result with an independent fixed-form HMAC-SHA1 reference; the application does not use custom crypto validation.

A request's path/query must match the configured endpoint. Host and forwarded headers cannot redefine the URL used for signing. Thus a correctly signed request remains valid when irrelevant forwarding headers change; a request signed for the attacker's URL is rejected. The token/signature never appear in errors or event logs. CallSid/MessageSid use realistic CA/SM plus 32 hex characters; placeholder identifiers such as SM_TEST_1 are not accepted. Unknown or malformed fields never become raw SQL. SID hex case is normalized only after signature verification.

Configuration is restricted to exact HTTP loopback simulator URLs. It is not a deployable live provider adapter. Live mode fails closed with 503, even if the simulation flag is true. No Twilio account SID/Auth Token, real recipient, REST messaging client or send method is configured. There is no tunnel step and no real outbound network operation in the webhook implementation. Existing unrelated application routes retain their own behavior.

## Consent, opt-out and idempotency

LAB9_SMS_ENABLED defaults to false. Only the exact string true enables virtual confirmations. The SQLite trusted fixture record must also have granted=1 and opted_out=0. Alpha is a consented SYNTHETIC role; beta is nonconsenting. This is not evidence of consent by real people. The voice route ignores no security override: caller consent/optIn/smsEnabled fields are explicitly rejected. All accepted phone values are the saved fictional fixture contacts; other phone values fail validation without being logged.

BEGIN IMMEDIATE, a unique event_key and UNIQUE call_id in outbox atomically combine the voice-event claim, flag/consent/opt-out check and optional virtual-message creation. Separate-process contention is tested, not only sequential in-memory requests. Duplicate HTTP/provider retries get the same minimal XML and no second confirmation. Reopening SQLite or restarting the actual Next process preserves the claim. A call originally suppressed stays suppressed on retry, even if configuration later changes; a genuinely new call ID is needed for a new event.

The SMS template is: “CIS 3610 Neighborhood Project: this is your simulated confirmation. No real SMS was sent. Reply STOP to opt out.” It is static, includes no personal/property data and is displayed by the fixture driver rather than sent to a phone. A signed simulated STOP atomically persists opt-out. Repeated STOP is idempotent; START does not automatically grant consent or clear a prior opt-out. The simulator only handles this documented STOP subset, not a complete carrier opt-out/compliance integration.

Status callbacks must reference a known virtual message and matching trusted recipient role. Unknown/mismatched message IDs return 404. Callback idempotency uses MessageSid plus allowlisted status, permitting different lifecycle events for one message. queued/sending/sent can advance; delivered/failed/undelivered are terminal and cannot regress or overwrite each other. Out-of-order callbacks are recorded as ignored. Status callbacks never create messages.

## Privacy, logs and local limits

SQLite stores opaque event/message IDs, kind/status, redacted last-four phone suffixes and opaque alpha/beta consent labels. It stores no full phone number, body, signing token, signature, recording, caller IP or arbitrary headers. The outbox is a virtual ledger with no full recipient or message body. Static saved fixture files contain fictional full values for reproducible input; those files are not event logs. Public GET routes do not expose the ledger. Event evidence contains only the minimal redacted application/provider fields, with explicit simulation labels.

The .lab9 directory and all SQLite/WAL sidecars are ignored, directory mode 700 and files 600. Raw tokens are generated directly into ignored configuration, never command arguments, history or screenshots. The application catches failures into safe generic errors and does not log exception objects. Tests inspect ledger rows, SQLite/WAL bytes, captured production server output and error responses for full fixture numbers/token/raw-body markers. Framework/infrastructure startup/access logs are distinct from the deliberately minimal application event export; no real caller is involved.

The bounded fixed-window limiter uses a single counter per known endpoint, no IP/identity key. Default 120 requests/minute/endpoint/Node process; excess returns 429 with Retry-After. It resets on process restart and is not a distributed anti-abuse system. This is not production global rate limiting. Signature validation authenticates request integrity, not freshness; durable idempotency handles repeated known IDs, but deleting the ledger loses replay history. There is no automatic tombstone expiry during the lab.

SQLite is intentionally local persistent storage on one host. It is not safe to claim shared, multi-region or ephemeral serverless durability. Production would require approved access, real consent/compliance, secure live config/rotation, durable shared queue/outbox, provider-side reconciliation and appropriate retention/rate limits. Those optional live extensions are not needed for the simulator exercise.

## Reproduce without paid services or Supabase

Use Node 24, the repository and npm dependencies. No Supabase instance or hosted account is needed for these webhook checks. setup:lab9 installs only the official Twilio validation SDK and generates a private random simulator token. Next treats that server package as external; browser bundles never import it.

```bash
node scripts/setup-lab9.mjs
npm run check:lab9
```

The runner uses its own ignored test-state.sqlite, builds Next, then starts a production server on 3110 to verify signatures, errors, default-false flag, consent, actual process restart, duplicates, callbacks, rate limiting and privacy. It then runs the separate reproducible demonstration using state.sqlite. It does not reset or modify Supabase. Existing unit regressions are included; the preexisting full Lab 8 CI still runs independently when triggered by PRs.

```bash
npm run demo:lab9
```

The demo starts/stops its own production process. Do not already occupy port 3110. It enables only virtual confirmation processing, posts a signed fictional call twice, sends a signed simulated delivered callback, prints redacted IDs/suffixes and saves simulator-reconciliation.json. If the main demo ledger has a persisted opt-out, it truthfully shows suppression; never clear a real consent decision to force a demo. The check runner uses an isolated fresh test ledger for deterministic consent cases.

To reproduce STOP and retry scenarios, run the automated test suite and inspect the redacted test-state event export. Fixture URLs/token are read by scripts directly from ignored config; do not print config contents. Never paste full fixture request bodies/signature headers into screenshots represented as redacted event logs.

## Evidence and status

Assistant actually ran 17 dependency-free protocol/SQLite test groups, including four independent concurrent processes. Source/installer checks are separate. Official SDK/Next integration, lint/build, npm audit and CI still need actual Codespaces execution; no results are invented here. Reports generated by check:lab9:
- docs/evidence/lab9/check-results.json
- docs/evidence/lab9/route-results.json
- docs/evidence/lab9/redacted-application-events.json
- docs/evidence/lab9/simulator-reconciliation.json
- docs/evidence/lab9/dependency-audit-production.json
- docs/evidence/lab9/secret-scan.json

No optional Twilio sandbox/number demonstration is claimed. A successful local simulator can satisfy the stated reproducibility path; unlike Lab 8's mandatory hosting/study requirements, this lab explicitly allows simulator-first work without paid services. Peer review/attributable partner participation remain actual separate actions.

References: https://www.twilio.com/docs/usage/security ; https://www.twilio.com/docs/usage/webhooks/webhooks-security ; https://nodejs.org/download/release/v24.20.0/docs/api/sqlite.html


## Completed Codespaces verification

61 unit/regression tests and 17 production webhook checks passed.
Lint, production build, production dependency audit and secret-pattern
scan passed. Official SDK signatures were checked against an independent
fixed-form HMAC computation.

Verification covered invalid signatures, wrong URLs, body tampering,
missing fields, unsupported methods/types, oversized/chunked bodies,
concurrent duplicates, replay after actual server restart, trusted consent,
default-disabled SMS, STOP, unknown/out-of-order callbacks, rate limiting,
safe errors and sensitive-data minimization.

The local demonstration reconciled the same call/message IDs in simulated
provider and application logs. A repeated call created exactly one virtual
confirmation. Only redacted phone suffixes appeared in event evidence.

No real Twilio account, call, SMS, recording, tunnel, hosted database or
provider delivery is claimed. These are real local simulator test results.
Peer review remains pending.

Commit reference: Implement signed Lab 9 webhook simulator and durable idempotency.
