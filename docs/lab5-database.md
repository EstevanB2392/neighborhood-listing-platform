# Lab 5 — PostgreSQL, Supabase, CRUD and RLS

Contributor: Ethan Franklin (ethanfranklinca). Branch: feature/database, based on refactor/ethan-lab4. This completes missing Lab 5 functionality rather than redoing an already complete lab. Existing PRs remain separate and unmerged until reviewed. No partner contribution or review is invented.

## Existing work inspected

The current branch inventory showed supabase/properties_rls.sql on main/feature/database-rls and exam service migrations/routes on exam/services-booking-eval. The supplied ZIPs confirmed a permissive properties-only SQL prototype and a separate services/bookings subsystem. This work reuses their server-only client, explicit-column reads and column-restricted RLS patterns conceptually; it does not merge or overwrite the exam subsystem. Existing SQL remains historical and is not part of the new migration sequence.

## Entity relationship

```mermaid
erDiagram
 PROFILES ||--o{ PROPERTIES : owns
 PROFILES ||--o{ SPONSORS : owns
 PROPERTIES ||--o{ PROPERTY_SPONSORS : links
 SPONSORS ||--o{ PROPERTY_SPONSORS : links
 PROFILES ||--o{ INQUIRIES : sends
 PROPERTIES ||--o{ INQUIRIES : receives
```

profiles.id also references Supabase auth.users.id. property_sponsors has a composite primary key; all other tables use UUID primary keys. Foreign keys and NOT NULL constraints protect required references. The numbered transaction is supabase/migrations/20261207000100_lab5_database.sql.

Owner references use RESTRICT: an account cannot be removed while it still owns listing/sponsor content. Join rows cascade with deleted parents. Inquiries cascade with deleted properties or sender profiles: this deliberately deletes associated messages, suitable only for this synthetic classroom demo; production retention needs a separate decision. Removing an auth user cascades to its profile, but ownership RESTRICT can block the transaction. Ordinary users have no deletion grants.

Price is a USD sale amount, not monthly rent. Intentional zero prices, beds and baths remain allowed; area must be positive. ZIP syntax is five ASCII digits, not geographic verification. State is CA for this classroom scope. Numeric storage has two decimal places and finite upper bounds; the API rejects extra decimal precision, whereas direct PostgreSQL numeric input can be rounded to the declared scale before checks. Upper bounds on bedrooms, bathrooms and area are explicit classroom safeguards, not stakeholder-confirmed rules. Sponsor URLs use a deliberately limited HTTPS hostname pattern; this is not proof that a URL is trustworthy and the server never fetches it.

Database triggers manage updated_at. Client INSERT/UPDATE column grants exclude IDs, timestamps, approval, activation and ownership changes. Profiles are provisioned by local trusted administration; there is no user-controlled profile provisioning or SECURITY DEFINER function. No added audit_events extension is required.

## Access matrix / expected results

| Actor | Public reads | Private reads | Writes / expected denials |
|---|---|---|---|
| Anonymous | Approved properties, active sponsors, links satisfying both | No drafts/inactive rows; profiles/inquiries denied | No inserts/updates/deletes |
| Owner A | Same public catalog | Own properties/sponsors and own profile; inquiries as sender or target property owner | Insert own draft/inactive content; edit own unapproved/inactive content only |
| Owner B / unrelated user | Same public catalog | Cannot read A's draft or inactive sponsor; unrelated inquiries hidden | Cannot edit A's records or impersonate an inquiry sender |
| Stored admin using normal user token | Same public/own policies | No automatic elevated database access | Only verified server admin route elevates after stored-role check |
| service_role | All rows, including private records | Elevated trusted access bypasses RLS | Provision profiles, approvals, activation, relationships and deliberate deletes |

RLS is enabled on all five exposed tables. Missing grants/policies deny access. Empty SELECT/UPDATE results and privilege errors are both expected denial forms; the live tests distinguish them. Public association checks explicitly require approved AND active even for owners who can see private parents. There are no recursive policy dependencies.

## Server routes and UI

- GET /api/lab5/listings: anonymous user-scoped client, explicit public columns, approved-only filter, stable ordering, limit 50, no-store, generic 503 on failure.
- POST /api/lab5/listings: bearer token verified through auth.getUser; strict allowlisted input; owner derived from verified user; database default draft; 201 on success.
- PATCH /api/lab5/listings/[id]: same verification and strict partial schema; own draft/pending only; missing/forbidden row returns generic 404.
- PATCH /api/lab5/admin/listings/[id]: verified bearer token plus stored own-profile admin role, strict approval-only body, then separate server-only service client. Normal owners receive 403.
- /lab5: client fetches the read route, with loading, empty and generic error/retry states. It lists fictional property facts without publishing service credentials. Mutation endpoints are demonstrated through automated real-auth tests; a login/editor interface is outside this lab's required read UI.

Supabase query-builder values are passed as data through PostgREST; no user-controlled SQL strings or dynamic selected columns. Requests use bearer headers rather than cookies, with no permissive CORS headers. Bodies are bounded to 16 KiB and validated with existing Ajv; no coercion or extra fields allowed. Detailed database errors and tokens are not returned or logged by routes. Every database client module is server-only. The admin route cannot accept role claims from request bodies; role comes from the protected profiles row.

## Local configuration and commands

Ethan has no hosted Supabase access. Docker is available in his Codespace (reported server version 29.9.2-2). The dedicated local Supabase project is cis3610-lab5. No Supabase login, linked hosted project or hosted credentials are used. Keep all forwarded database/API ports private. The Next.js port is the only route needed for browser viewing; no public Supabase Studio is started.

The installer writes the source files on feature/database. Then:

```bash
node scripts/setup-lab5.mjs
npm run check:lab5
```

Setup installs the exact resolved supabase-js v2 and server-only dependency, pins CLI 2.75.0, updates package.json/package-lock.json, starts the local database/Auth/API containers, writes .env.local privately, applies numbered migrations and seeds synthetic users. The check runner rebuilds ONLY the dedicated local database from migrations, reseeds, runs Lab 2/Lab 3 regressions and Lab 5 validation tests, lint/build, real RLS/API tests, a misconfigured-server safe-error test, and a fetched-history secret-pattern audit. It uses temporary Next production servers on ports 3105/3106 and then stops them. Do not run the check runner against a valuable/shared database; its local reset intentionally replaces this project's fictional test data.

.env.example contains placeholders only. .env.local and .lab5-local.json (random fictional account passwords) are ignored and chmod 600. SUPABASE_SERVICE_ROLE_KEY has no NEXT_PUBLIC prefix and is used only by server modules or local admin scripts. The setup never prints credentials. It preserves unrelated existing .env.local instead of overwriting it. Supabase local runtime state and signing keys are ignored.

The scan covers all locally fetched Git refs and tracked/nonignored working files using patterns for JWTs, Supabase secret keys, GitHub tokens, private keys, cloud access IDs and remote credential-bearing PostgreSQL URLs. It reports file/blob identifiers only. This is a documented pattern audit, not a proof against every possible secret format. Actual findings must be resolved before PR creation; never paste found secrets into chat or the log.

## Completed verification

Codespaces passed 23 Lab 2/Lab 3 regression tests, four Lab 5 validation tests,
22 live RLS/API checks, lint, production build, clean local migration rebuild,
and the secret-pattern scan. Service-role bypass was distinguished from
ordinary-user RLS enforcement.

Ethan confirmed the approved listing, empty state and restoration, loading
state, and unavailable message after a 10-second timeout. Restarting the
local REST container and clicking Try again restored the listing.

The initial live test failed with email_provider_disabled. Enabling the
email provider while retaining the global signup restriction corrected it.
The complete command runner subsequently passed.

Next.js and eslint-config-next were updated to 16.5.0, and source-map-js was
updated after the production audit identified vulnerable dependencies.
The complete runner passed again after those updates.

Latest production audit: 0 findings.
Full dependency audit: 11 findings remain; this does
not represent a clean full-tree audit. Exact severity counts and dependency
details are preserved in the audit reports.

The timeout fix was added after the complete runner passed and verified
through Ethan's browser error/retry test. Final lint/build and secret scanning
are run before committing. No hosted Supabase execution, GitHub CI result,
screen-reader audit, or peer approval is claimed.

Evidence: docs/evidence/lab5/ contains command, live-test, secret-scan,
dependency-audit and user-reported browser results.

## References and AI review

- https://supabase.com/docs/guides/local-development/cli/getting-started
- https://supabase.com/docs/reference/javascript/auth-getuser
- https://www.postgresql.org/docs/17/datatype-numeric.html
- docs/ai/ethan-lab5.md
- docs/ai/lab5-ai-studio-response.md

Peer review and merge remain pending. Branch depends on refactor/ethan-lab4; retarget its PR to main only after prerequisite branches merge.
