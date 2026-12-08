# Lab 6 — Contextual sponsor matching

Contributor: Ethan Franklin (ethanfranklinca). Proposed branch: feature/sponsor-matching, based on feature/database commit 2b55e2ac9ecbaad98d56368361dc415f16312562. Lab 5 PR #12 remains separate until reviewed/merged. No teammate approval or pair role rotation is invented.

## Repository check and scope decision

Ethan fetched remote branches and listed sponsor/matching-related files. The only candidate was src/components/lab2/SponsorBanner.tsx. ChatGPT also inspected the complete supplied feature/database ZIP source/routes/tests/migrations: no selector, campaign model, impression event, safe click route or matching tests existed. Therefore this lab completes missing work instead of refactoring a completed engine. Existing Lab 2/3/5 routes and canonical Lab 3 data are preserved.

## Eligibility and deterministic selection

The pure selectSponsor(context,candidates) in src/lib/lab6-matching.ts accepts only property ZIP, fixed placement property_detail, and a finite injected millisecond clock. It neither reads the clock itself nor uses random values, identity, cookies, IP, sensitive traits, demographics, search history, property price or caller information. Extra context keys are rejected. Website requests derive ZIP from the approved property's stored record, never a caller-supplied ZIP.

A candidate must have an approved campaign, active sponsor, correct placement, valid date bounds with start <= now < end, and an exact primary ZIP or explicit coverage ZIP match. UTC offsets represent instants consistently. Malformed/rolled-over dates fail closed. The guarded classroom date range is years 2000–2100, and fixture dates deliberately cover the exercise through 2098. An invalid row is excluded; duplicate campaign IDs invalidate the entire set to prevent order-dependent shadowing.

ZIP strings must be exactly five ASCII digits. We do not trim, parse ZIPs as numbers, calculate numeric proximity, infer distance, or verify ZIP existence. 00000 is syntactically valid but is not a verified location. Coverage means a specifically configured service-area ZIP, not geographic adjacency. The synthetic coverage data are not real sponsor approvals or instructor-approved geographic data. Real deployment requires approval of actual service areas before setting campaigns approved. No external geographic dataset or radius calculation is needed for this ZIP-membership approach.

Eligible campaigns sort by priority descending, then campaign ID ascending using explicit code-unit comparison. Exact matches do not automatically beat higher-priority coverage matches. This stable choice intentionally favors the same winner until campaign/context inputs change; no fair rotation or weighted extension is claimed. Candidates are not mutated. At most 100 candidates are accepted; the query requests 101 and an oversized set fails closed rather than pretending an arbitrary truncated set is complete.

## Query and private columns

A second numbered migration creates sponsor_campaigns and sponsor_impressions. It does not rewrite the Lab 5 migration. Campaign RLS exposes only approved, current campaigns whose sponsor is active. Anonymous/authenticated users receive SELECT on explicitly named public campaign columns, not table-wide SELECT. Private internal_review_notes is not granted, so SELECT * and explicit note requests fail. Campaign writes require trusted service access; there is no public campaign-administration route.

The application uses an anonymous-scoped client regardless of caller identity. It fetches the approved property and joins the sponsor catalog through an explicit safe projection. The campaign query filters placement, approval, start/end, sponsor activity, and primary/coverage ZIP. Its interpolated ZIP predicate uses only a stored value that already passed the five-ASCII-digit guard. Public DTO output includes campaignId, sponsorId, name, description, href and match explanation; it excludes notes and other campaign internals. Database errors return generic messages, not raw query output.

## Destination and click policy

Destinations must begin with lowercase https://, parse as HTTPS, contain no credentials, whitespace/control characters or backslashes, use exact hostname example.com, and have no nondefault port. Subdomains, suffix-lookalikes, trailing-dot hostnames and unallowlisted origins are rejected. The URL parser normalizes explicit HTTPS :443 to the empty/default port; that equivalent safe origin is accepted. Hostname case normalizes safely. Approved stored paths and query strings are retained; no browser request can supply or append a destination. This is a classroom allowlist, not a statement that any arbitrary HTTPS website is trusted.

GET /api/lab6/click accepts exactly one propertyId and one campaignId. Extra destination/next parameters, duplicate keys and malformed IDs return 400. It reloads current property/campaign/sponsor data and reruns selection using the current server clock. A stale, unapproved, inactive, expired, nonselected or mismatched campaign returns 410; database failures return 503. Only the selected stored safe URL receives a 302, with Cache-Control: no-store and Referrer-Policy: no-referrer. Rechecks occur per request; no stronger cross-request transaction guarantee is claimed.

## Disclosure and fallback

/lab6 shows three approved synthetic properties. Each paid placement has an adjacent visible Sponsored label, sponsor name/description, contextual explanation and ordinary keyboard-accessible sponsor link. The link uses rel=sponsored noreferrer and no-referrer policy. If no candidate qualifies, a visibly separate Community message appears without pretending to be a paid ad. Server query errors produce an unavailable message rather than falsely asserting no sponsor exists.

## Restrained impression events

The client uses IntersectionObserver to wait until at least half a placement remains visible for 500 ms. It attempts at most one event per component mount and does not send impressions for the house fallback. Scrolling out before the dwell time cancels the timer; reentry can start it again. The application creates no tracking cookies or storage IDs and uses no user IDs or IP-based deduplication. Same-origin requests may carry existing Codespaces proxy authentication cookies; the event handler does not inspect or persist them. A page reload or new mount can create another event. Failed telemetry is not retried and does not block the page.

POST /api/lab6/impressions accepts only propertyId and campaignId, with a bounded body. It rejects extra fields such as IP, referrer, userAgent, userId, full URL or submitted timestamp. The server reloads the placement and confirms current selection before inserting. These request IDs are validation inputs and are not stored in the event row.

The event table contains exactly sponsor_id, placement, created_at (database default) and page_context (fixed property_detail). No public read/write grant exists. A separate server-only service client writes the narrow event. No automatic Auth check is needed for this intentionally public diagnostic endpoint; campaign revalidation is the authorization boundary. Real visitors can replay a valid request, and no global server rate limit, billing accuracy or bot resistance is claimed. This is local classroom diagnostics only. Provider/network infrastructure can have its own access logs; the no-IP claim concerns the application's stored event schema, not infrastructure outside this code. Local diagnostic rows are retained only in the development project and can be removed by trusted administration after the exercise.

## Three predictable demonstration outcomes

| Synthetic property | ZIP | Expected outcome with current fixture dates |
|---|---|---|
| 100 Fictional Echo Way | 90026 | Exact ZIP: Fictional Neighborhood Market |
| 200 Fictional Griffith Way | 90027 | Explicit configured coverage: Fictional Neighborhood Market |
| 300 Fictional Arroyo Way | 91101 | Community fallback |

A second eligible sponsor ties on priority and loses by stable campaign ID. Additional high-priority draft, inactive-sponsor, expired, future and wrong-placement fixtures must never replace the eligible winner. Sponsor links lead to example.com, not a real commercial business. These properties are additional synthetic records: the existing /lab5 read view will also include them. Earlier Lab 5 evidence describes its original fixture at that time, not a permanent production record count.

## Setup and actual verification status

No new npm dependencies. The installer adds files and a central AI-log entry. On feature/sponsor-matching:

```bash
node scripts/setup-lab6.mjs
npm run check:lab6
```

Setup starts/reuses the existing dedicated local project cis3610-lab5, refreshes only its generated ignored local configuration, applies the new migration without a reset, restores the known Lab 5 seed and adds the Lab 6 fixture. It does not link to a hosted project or print credentials. The check runner restores the Lab 6 fixture, runs all four unit-test files, lint/build, actual query-plan capture, live HTTP/RLS/privacy checks, production audit and the existing secret-pattern scanner. The new scan report is saved under lab6 while preserving the prior Lab 5 report.

## Completed verification

Codespaces passed 41 unit/regression tests, 15 live integration checks,
lint, production build, the production dependency audit with zero findings,
and the current-file/fetched-history secret-pattern scan.

The actual anonymous-RLS EXPLAIN ANALYZE took 0.247 ms.
It returned two campaign rows and used sequential scans on the tiny fixture.
No optional indexes were added; production-scale performance is not inferred.

Ethan confirmed all three predictable outcomes, adjacent Sponsored labels,
keyboard sponsor navigation, and the example.com destination. The Network
screenshot confirmed two impression requests returning 204. Ethan confirmed
their payload contained only propertyId and campaignId.

Scroll-away/back duplicate suppression was not manually tested because
the page did not scroll. No browser result is invented for that case.

Corrections during verification:
- Restarted the stopped local stack and replaced the outdated inbucket
  exclusion name with mailpit.
- Moved the shared clock into the server data loader after lint rejected
  Date.now during page rendering. The pure selector remains clock-injected.
- Changed impression fetch credentials to same-origin after the private
  Codespaces forwarding layer returned 401. Both requests then returned 204.
  Existing proxy authentication cookies may travel with the request, but
  matching and event storage do not read, create or retain tracking cookies.

Command evidence predates only the final browser credential-mode correction.
Final lint/build and secret scanning are run before committing that change.
Browser results are user-reported; HTTP/RLS checks are actual local execution.
No hosted deployment, GitHub CI pass or peer approval is claimed.

Reports are preserved in docs/evidence/lab6/.
Running check:lab5 later resets local fixture data; reseed Lab 6 afterward.

## References

- https://nodejs.org/api/url.html#urlport
- https://www.postgresql.org/docs/17/using-explain.html
- docs/ai/ethan-lab6.md

PR and peer review pending. Initially target feature/database so the PR shows only Lab 6 changes; retarget to main after prerequisite merges. The supplied assignment lists Ethan with Jacob for Lab 6; Ethan's established requested reviewer is Estevan. No instructor-approved reassignment or unperformed partner contribution is claimed.
