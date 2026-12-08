# Ethan Franklin — Lab 6 AI provenance

Contributor: ethanfranklinca. Proposed branch: feature/sponsor-matching, based on feature/database. Commit reference: intended implementation title “Add contextual sponsor matching, safe redirects and restrained impressions”; no SHA or PR number invented before creation. Pair role rotation and peer review are not claimed without actual participation.

## Actual ChatGPT request and work

Ethan supplied Lab 6 and asked to inspect the repository before deciding whether to refactor or finish missing work. He requested a lean workflow with complete copy/paste actions. Ethan ran the remote-branch filename check and supplied its output and the current feature/database ZIP (base 2b55e2ac9ecbaad98d56368361dc415f16312562). ChatGPT inspected source/routes/tests/migrations, finding only a prior sponsor banner and no matching engine. This implementation therefore completes missing Lab 6 work.

ChatGPT proposed explicit ZIP-membership coverage, half-open campaign dates, fixed priority/code-unit tie order, a pure selector, safe public query projection, adjacent disclosure, house fallback, server-revalidated stored-URL redirects and minimal impression events. It produced code, migration, seed, adversarial unit tests, real local integration tests, query-plan capture, source checks and documentation.

Accepted choices: property context only; no sensitive or individualized targeting; no numeric ZIP proximity or unverifiable radius; no new dependencies; no speculative workload indexes; no claim of real sponsor approval or geographic validation from synthetic data. Rejected: fabricated previous work, interviews, peer approval, AI Studio use (not used in this lab), test results, production performance guarantees or fraud-resistant ad metrics.

## Exact Gemini prompt supplied

Act as an adversarial tester for this proposed CIS 3610 contextual sponsor-matching engine. Generate concrete boundary cases and expected results. Do not propose user profiling. Keep the review concise.

Existing application:
Next.js, TypeScript, PostgreSQL/local Supabase, approved property records, active sponsors, and server-only database clients.

Proposed implementation:
1. A separate campaign table references sponsors and stores approval, placement, start/end timestamps, primary ZIP, explicit coverage ZIPs, and integer priority. Internal review notes are excluded from public column grants and queries.
2. A pure selectSponsor(context, candidates) function receives property ZIP, placement, and an injected clock. No caller identity, sensitive traits, browsing history, IP address, or housing demographics.
3. Eligibility requires an approved campaign, active sponsor, matching placement, start <= now < end, and either exact primary ZIP or explicit coverage ZIP membership.
4. “Nearby” means an explicitly configured service-area ZIP match. It does not mean numeric ZIP proximity or a calculated distance. Classroom coverage fixtures are synthetic, not verified geographic data.
5. Rank eligible campaigns by priority descending, then stable campaign ID ascending using a locale-independent comparison. No randomness. Document that this favors the same campaign until inputs change.
6. No eligible campaign produces a house message. Sponsored disclosure appears adjacent to every paid placement.
7. Validate destinations as HTTPS URLs with no embedded credentials and an approved hostname. The classroom allowlist is example.com. Reject malformed URLs and unexpected ports.
8. A click route accepts only property/campaign identifiers, reloads approved records, rechecks current eligibility and the selected campaign, and redirects only to the stored validated URL. Never accept a destination URL from the request.
9. Record an impression only when the placement becomes visible. Event rows contain sponsor ID, placement, database timestamp, and allowlisted coarse page context. No IP, user ID, cookies, full URL, or referrer. Treat events as classroom diagnostics, not fraud-resistant billing data.
10. Demonstrate three predictable outcomes: exact ZIP match, explicit nearby coverage match, and house fallback.
11. Inspect EXPLAIN ANALYZE on the small fixture. Add indexes only if justified by the actual plan.

Attack dates and boundaries, malformed ZIPs, empty data, shuffled candidates, duplicate IDs, priority ties, unapproved/inactive records, unsafe URLs, stale click links, private-note exposure, and excessive telemetry.

Separate genuine defects from optional extensions. Suggest tests we should implement, with expected outcomes. Do not claim the proposed code already exists or that any test has run.

## Actual Gemini response and decisions

Ethan pasted the actual response in this chat. This is a faithful decision summary, not a fabricated verbatim response export.

Useful cases turned into tests: inclusive start/exclusive end; invalid/reversed bounds; UTC offsets; malformed ZIPs; empty candidates; explicit coverage membership; reversed/shuffled input; duplicate IDs; code-unit ties; draft/paused/inactive/future/expired records; URL credentials/suffix hosts/subdomains/unexpected ports; stale clicks; extra redirect parameters; private-note grants/serialization; rejected sensitive telemetry fields; database/query-plan checks.

Implemented fail-closed duplicate campaign IDs rather than silently deduplicating potentially conflicting records. Duplicate coverage ZIPs and malformed lists are rejected. Invalid highest-priority rows cannot become unsafe winners. A numeric ZIP differing by one is not inherently nearby.

Corrections/rejected claims:
- 00000 matches five-digit syntax. It is not automatically a known real ZIP, and this lab does not claim geographic existence validation.
- Gemini's URL test list included :443 among rejected variants. The WHATWG parser normalizes the default HTTPS port to empty. We accept that equivalent safe URL and reject nondefault :8443/:8080; a unit test verifies the distinction.
- Query strings are not intrinsically unsafe. We retain only the already stored approved destination's query, never caller-supplied redirect parameters.
- Gemini labeled hypothetical implementation mistakes as “genuine defects” before code existed. We treat them as design risks and tests, not confirmed historical bugs.
- Distinct fixed code-unit comparisons are deterministic. We do not use localeCompare or claim inconsistent sorting was observed in prior code.
- Rate limiting, billing-grade deduplication, weighted rotation, new workload indexes and an admin audit extension are deferred, with limitations documented. No IP-based tracking was added to solve those extensions.

Verification of these decisions used actual Node URL behavior and pure-function tests, explicit migration grants and DTO inspection. Official Node URL and PostgreSQL EXPLAIN documentation were consulted. No confidential business data or secrets were supplied to either AI.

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

ChatGPT supplied the setup, clock-loader and same-origin request corrections. Ethan applied them and performed the actual checks.

Commit reference: Add contextual sponsor matching, safe redirects and restrained impressions. This log accompanies that implementation.
