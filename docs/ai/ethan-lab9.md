# Ethan Franklin — Lab 9 AI provenance

Contributor: ethanfranklinca. Branch: feature/telephony-webhooks, based on feature/midterm-integration commit 26e214babf60bf9efa43264ffc4d3300c1f5f06c. Intended commit: “Implement signed Lab 9 webhook simulator and durable idempotency”. No SHA, PR, peer review or paid provider result is invented.

## Actual task and repository check

Ethan supplied Lab 9 and asked to inspect existing work before deciding whether to refactor or finish missing work. He ran git grep across all remote branches; no telephony/webhook candidates existed. ChatGPT read the supplied latest Lab 8 ZIP successfully before the follow-up message; no read was interrupted. Lab 9 was missing and therefore implemented. Ethan has no hosted Supabase access; the chosen simulator requires no Supabase/Twilio account and no real communications.

ChatGPT designed and prepared strict form routes, official SDK signature validation, streaming byte/deadline limits, durable local SQLite transactions, server-side synthetic consent, STOP simulation, monotonic callbacks, no-IP per-process limits, generic errors, privacy checks, a replayable fixture driver, event reconciliation and documentation. The real sender/paid adapter is absent, live mode fails closed and simulation processing defaults false. No tunnel, call, SMS, recording, real participant consent or external message was performed.

## Exact Gemini prompt supplied

Threat-model this proposed CIS 3610 Lab 9 webhook simulator. Focus on signatures, replay, idempotency, logging, PII minimization, rate limits, and safe errors. Return one concrete test per threat. Keep the review concise.

Plan:
- Next.js server routes accept application/x-www-form-urlencoded POST requests.
- Use the official Twilio SDK to verify X-Twilio-Signature against all received form parameters and a server-configured exact callback URL.
- Never derive the signing URL from caller-supplied Host/forwarding headers.
- Preserve the bounded raw body while parsing. Reject duplicate form keys, malformed encoding, missing required fields, unsupported methods/content types, and bodies over 16 KiB.
- Use synthetic CallSid/MessageSid fixtures and fictional phone numbers only.
- Generate a local simulator signing token in an ignored configuration file. Never print or commit it.
- Return minimal voice TwiML with no recording or message-sending instruction.
- Persist idempotency in local SQLite using provider event IDs and atomic transactions. Duplicate and concurrent retries must not create another simulated confirmation.
- Simulated SMS requires both an environment flag defaulting to false and a trusted server-side fixture consent record. Incoming request fields cannot grant consent.
- The SMS template identifies the CIS 3610 project and includes opt-out wording. Simulate opt-out handling without contacting anyone.
- Status callbacks must correlate with a known simulated message. Duplicate or out-of-order callbacks must not duplicate messages or regress a terminal status.
- Store/log only event IDs, allowlisted status, and redacted phone suffixes—not raw bodies, full numbers, tokens, signatures, recordings, or arbitrary headers.
- Add bounded rate limiting without collecting IP addresses; document its local deployment limits.
- No Twilio REST send adapter is enabled. Live mode fails closed. This is a local persistent simulator, not a claim of serverless production durability.
- Provide reproducible simulator steps and a minimal redacted event log that reconciles the same IDs on the simulator and application sides.

Identify genuine gaps versus optional production improvements. Cover valid/invalid signatures, wrong callback URL, modified body, missing fields, oversized/chunked body, retries after restart, concurrent duplicates, forged consent, opt-out, unknown status callbacks, and sensitive-data leakage.

Do not recommend disabling signature validation, using paid services, exposing secrets, or contacting real recipients. Do not claim any code or tests already exist.

## Actual critique and decisions

Ethan pasted Gemini's threat table and gap analysis in this chat. This is a decision summary, not a fabricated verbatim export. Accepted: atomic unique event/message claims; independent-process contention tests; actual chunk counting and read deadline; both consent and flag gates inside the claim transaction; durable opt-out; unknown/cross-recipient callbacks rejected; terminal status protection; sanitized errors; privacy checks against rows/files/output; rate-limit reset/scope limitations. All are covered by prepared native or production-route checks.

Corrected:
- Gemini's host-spoof case implied that a changed forwarding header itself should fail a valid signature. The correct boundary is to ignore that header for signing: wrong-URL signatures fail while correct configured-URL signatures remain valid. Both cases are tested.
- SM_TEST_1 is not a realistic Twilio SID. Fixtures use CA/SM plus 32 hex characters, normalized only after authentication.
- Signature verification for URL-encoded forms uses every decoded parameter and exact configured URL, not raw-body hashing. Raw input remains bounded/preserved during parsing; unsupported JSON is rejected rather than verified incorrectly.
- Threats in a proposed design are test requirements, not previously confirmed implementation exploits. No exploit or provider delivery is invented.
- Caller-supplied consent fields receive 400 as invalid payload; a trusted nonconsenting fixture receives ordinary XML but no virtual confirmation. HTTP 403 is reserved for invalid signatures, not a falsely claimed real consent decision.

Deferred production extensions: distributed rate limiting, replicated/serverless durability, queue/dead-letter dashboard, paid Twilio REST sending, live compliance/opt-out integration and secret rotation. They do not replace required simulator security tests. Node SQLite and Twilio request validation behavior were checked against official docs.

## Actual verification status

Assistant ran 17 protocol/durable-store test groups, including four concurrent independent Node processes, reopen/replay, raw-body caps/deadline and PII-at-rest checks. New source syntax/installer checks are reported separately. The assistant cannot install the SDK/app dependencies or run the user's Next/Docker environment; no SDK integration, full build, audit, CI or live provider result is claimed in advance.

Codespaces reports will be generated under docs/evidence/lab9. All virtual provider logs must remain explicitly labeled simulated. The fixture driver uses no external messaging endpoint. This entry and later actual evidence accompany the intended implementation commit; requested Estevan review is not approval or a claimed midpoint role switch.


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
