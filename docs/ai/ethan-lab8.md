# Ethan Franklin — Lab 8 AI provenance

Contributor: ethanfranklinca. Prepared branch: feature/midterm-integration from feature/sponsor-matching (36e9ed21a5f10e355891a5a38715dd7b88e240ac). Proposed implementation commit title: “Prepare Lab 8 integration, production tests and release evidence”. No commit SHA, PR, CI success, deployment, usability results or release is invented.

## Actual request, audit and work

Ethan supplied Lab 8, asked to continue quickly, and stated Lab 7 was locked and hosted Supabase access was unavailable. ChatGPT inspected the supplied latest Lab 6 ZIP plus actual gh PR/release output. Six remediation PRs remained open; no release existed. The source had separate demonstration routes and Lab 2/3 CI, so Lab 8 needed integration and release preparation rather than a small refactor of a completed lab.

ChatGPT prepared /midterm by reusing approved database reads, existing filter behavior, deterministic matching, disclosure, safe redirects and minimal impressions. It added unknown-response validation, image fallback, production Chromium failure/layout/accessibility tests, clean local DB/RLS/API regression orchestration, a two-job CI workflow, and candid release/usability/demo/deployment/rollback documents. The script never tags or publishes. Release gate stays HOLD for missing external evidence.

## Exact Gemini prompt supplied

Act as a release-readiness reviewer for CIS 3610 Lab 8. Identify missing evidence, high-risk assumptions, and the smallest set of release blockers. Do not equate a successful build with a tested product.

CURRENT VERIFIED EVIDENCE:
- Next.js 16.5.0 application with local Supabase.
- Labs 2–6 include typed cards, validated data, database/RLS routes, and deterministic contextual sponsor matching.
- 41 unit/regression tests and 15 live Lab 6 integration checks passed.
- Earlier Lab 5 checks included a clean migration rebuild and 22 live database/API checks.
- Lint/build and production dependency audit passed.
- Browser checks confirmed sponsor disclosure, three predictable sponsor outcomes, safe navigation, and two impression requests returning 204.
- Scroll-away/back impression suppression was not manually tested.
- Small-fixture EXPLAIN ANALYZE took 0.247 ms; this is not a production benchmark.

CURRENT GAPS:
- PRs #7, #8, #9, #10, #12, and #13 remain OPEN.
- No GitHub release exists.
- Existing CI covers Labs 2–3, not the complete integrated system.
- Features currently use separate demonstration routes.
- No hosted Supabase access is available to Ethan.
- No verified deployment of the integrated branch exists.
- Lab 7 is locked and its requirements are unavailable.
- No five-person or instructor-approved usability study has been conducted.
- No five-minute demo or final retrospective is claimed.

PROPOSED WORK:
1. Add one integrated /midterm journey using existing property filtering, database reads, sponsor selection, disclosure, and safe links.
2. Add a safe image fallback.
3. Test a happy path and five failures: no results, invalid filter, database failure, expired sponsor, and failed image.
4. Add PR/main CI with locked dependencies, lint, unit tests, clean local Supabase migration/seed, RLS/API tests, production-mode browser tests, accessibility checks, and responsive layouts.
5. Prepare a release checklist, three-task usability protocol with blank results, five-minute demo script, individual reflection, release notes, and rollback instructions.
6. Keep v0.5.0 unpublished until the reviewed code reaches main, CI passes on the exact release commit, hosted deployment passes smoke tests, usability evidence exists, and Lab 7 scope is resolved with the instructor.

Return:
- Smallest set of genuine release blockers.
- Concrete integration and failure-test cases.
- Problems in this proposed plan.
- What can be prepared now versus what requires real access, participants, or instructor decisions.

Do not invent results, approve skipping Lab 7, propose disabling RLS, or treat Codespaces as the required hosted deployment. Keep the review under 600 words.

## Actual Gemini response and decisions

Ethan pasted Gemini's release-readiness review in this chat. This is a decision summary, not a claimed verbatim export. Gemini identified five blockers: reviewed main integration, complete CI on exact release SHA, hosted deployment/smoke, Lab 7 scope, and real usability evidence. It proposed the happy path/five failures, warned about heavy CI, draft rework and untested impression scroll-back, and distinguished preparatory work from real-access/participant requirements.

Accepted: all five real release blockers; explicit production-mode failure tests; actual private-window smoke still required; no substitution of synthetic personas or Codex for real usability; a narrow-screen browser test for visibility and scroll-back; current local success is not hosted readiness. Team roles/reviews are not fabricated and no unapproved reassignment is claimed.

Adapted: CI has a fast first job then one small full integration job with a single Chromium worker. Full-stack PR/main validation remains necessary for this lab; it was not removed merely to shorten runtime. Rejected the idea that candidate release notes/demo/rollback preparation must wait for all merges: templates are useful now when clearly labeled and final claims remain pending. Final release notes must be rewritten after actual scope and results exist.

Did not add click-event storage from the review's happy-path description. Safe click routing is tested directly; the requirement is a minimal impression event, and extra tracking is unnecessary data collection. No new sensitive or individualized targeting, production-performance claim, RLS bypass for normal reads, or speculative Lab 7 feature was added.

## Verification status and limits

Assistant-side actual checks are recorded under docs/evidence/lab8/assistant-checks.json: new response-adapter unit tests, dependency-free source syntax/installer checks and expected HOLD behavior of the release gate. They do not establish a Next production build, Playwright/axe pass, DB reset/RLS run, GitHub Actions pass, hosted deployment, real participant session or demo rehearsal. Those remain pending until actually run and recorded.

The assistant environment cannot download the app/browser dependencies or run the Codespaces Docker stack. The prepared local runner deliberately rebuilds only the dedicated synthetic local DB, preserves earlier reports and records current results separately. Hosted seeding is not performed: current seed scripts intentionally reject non-loopback URLs, and the owner must supply a reviewed hosted-development path rather than weakening the guard.

Useful/rejected output, checks and this entry accompany the actual implementation commit once Ethan applies/verifies it. His personal reflection is left for his actual experience and commit references. No tag or GitHub release is created by this package.


## Completed local integration verification

Ethan ran the complete candidate suite in Codespaces:
- 44 unit/regression tests passed.
- 22 Lab 5 and 15 Lab 6 live database/API checks passed.
- All 13 production Chromium tests passed.
- Clean application of both migrations, lint and production build passed.
- Production dependency audit reported zero findings.
- Current-file/fetched-history secret-pattern scan passed.
- Actual small-fixture query execution: 0.181 ms.

Browser coverage includes the happy path, no results, bad filter, actual
local REST outage and retry, expired campaigns/stale redirects, broken
images, malformed response rejection, keyboard navigation, three responsive
widths, automated accessibility checks and impression scroll-back suppression.

The first browser run had three locator failures because Next.js adds its
own route-announcement alert. ChatGPT supplied scoped main-content locators;
Ethan applied them and reran the full suite successfully. Assertions were
retained, and the application error messages were verified.

This is local production-mode evidence, not hosted deployment or human
usability. Main merges, exact-main-commit GitHub CI, hosted/private-window
smoke tests, usability, Lab 7 scope, demo rehearsal and release remain pending.
No tag or release has been created.

Commit reference: Prepare Lab 8 integration, production tests and release evidence.


## Verified GitHub PR CI

PR #14: https://github.com/EstevanB2392/neighborhood-listing-platform/pull/14
Run: https://github.com/EstevanB2392/neighborhood-listing-platform/actions/runs/47978535250
Checked SHA: f9c710060c6f7c55d84131d75984e29fcbaae992
Event: pull_request
Conclusion: success; fast and integration jobs passed.

This verifies the PR candidate. It does not establish CI on a merged main
release commit, hosted deployment, usability completion or Lab 7 approval.
Evidence: docs/evidence/lab8/github-ci-results.json.
