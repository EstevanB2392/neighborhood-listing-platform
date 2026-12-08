# Lab 8 — v0.5.0 integration candidate

Status: preparation, NOT a released or fully completed Lab 8. Contributor: Ethan Franklin (ethanfranklinca). Team C: Estevan Brown, Ethan Franklin, Jacob De luna, Nicholas Payan. No partner role acceptance, participation or peer approval is invented.

## Current repository audit

Ethan fetched origin and supplied gh pr list output: #7 (refractor/ethan-lab1→main), #8 (Lab 2→main), #9 (Lab 3→Lab 2), #10 (Lab 4→Lab 3), #12 (database→Lab 4), #13 (sponsor-matching→database) are OPEN. Exam PR #6 is also OPEN and is not included in this release scope. Earlier PRs #1/#2/#3/#5 are MERGED. gh release list returned no releases. The actual Lab 1 branch spelling is refractor/ethan-lab1.

The supplied integration baseline is feature/sponsor-matching commit 36e9ed21a5f10e355891a5a38715dd7b88e240ac. It contains completed local Lab 5/6 implementation and evidence, but separate demo routes and only Lab 2/3 CI. Lab 7 is locked and its requirements are unavailable. Ethan has no hosted Supabase access. No integrated hosted release, exact release-commit CI, five-person/instructor-approved usability study or rehearsed five-minute demo is claimed.

## Bounded implementation

New /midterm route integrates the existing database read route, Lab 2 filter behavior, property details/favorites, Lab 6 anonymous-scoped contextual matching, Sponsored labels, safe redirects and restrained impressions. It displays only the three explicitly identified synthetic release fixtures, rather than silently promoting all test rows into the demonstration. Other lab routes remain intact. Existing homepage/metadata/README changes in pending Lab 1 are not overwritten; the release entry URL is /midterm.

The read boundary validates unknown response data, rejects malformed/duplicate/nonfinite inputs and maps explicit public fields. House illustrations are static SVGs with truthful alt text; an image error has an accessible, fixed-size textual fallback. Filters operate on approved fetched data; they do not become raw SQL. Listing and sponsor requests use 10-second timeouts and safe messages. A sponsor-service error is distinguished from a genuine house fallback. Favorites reset when their card unmounts; no persistence is promised. Filter changes can remount placements and create a new diagnostic impression, as documented in Lab 6.

No fake voice interface or presumed Lab 7 features are added. Lab 7 remains a release-scope blocker until actual requirements or an instructor-approved exclusion is documented. Weighted sponsor rotation, production analytics, click-event storage, a full content-management system and the separate exam subsystem are deferred nonessential scope. This plan does not claim an actual GitHub milestone was edited; any existing milestone must be reconciled during team review.

## Local workflow and evidence

Branch: feature/midterm-integration, based on feature/sponsor-matching. PR initially targets that parent to isolate the changes; after prerequisite PRs merge, retarget integration to main and resolve actual conflicts. Fetch main, inspect diff/ancestry, and keep all integration changes in reviewed PRs. Do not mark stacked branches merged or rewrite shared history.

Setup adds exact resolved development dependencies @playwright/test v1 and @axe-core/playwright v4, installs Chromium/system browser dependencies, starts the same dedicated local Supabase project and prepares synthetic fixtures. No hosted credentials or project linkage is used. Configuration remains in ignored .env.local and fictional test-account passwords in ignored .lab5-local.json.

```bash
node scripts/setup-lab8.mjs
npm run check:lab8
```

IMPORTANT: check:lab8 intentionally resets ONLY the dedicated local project cis3610-lab5, applies both versioned migrations from zero, and reseeds synthetic data. It replaces local fictional rows and diagnostic events, not committed evidence. Do not run it against a valuable/shared database. The script checks project ID and loopback configuration first. Earlier Lab 5/6 reports are backed up and restored; current regression evidence goes under docs/evidence/lab8.

The runner performs unit regression, lint/build, clean database reset, Lab 5 live RLS/API checks before adding Lab 6 fixtures, Lab 6 live checks, actual query plan, and Chromium tests against Next production mode on port 3107. It also audits production dependencies and scans current files/fetched history for secret patterns. It does not equate local checks with hosted deployment, human usability, full WCAG compliance or release readiness.

Browser tests include happy path; no results; invalid filter; actual local REST outage with timeout/retry; expired campaigns plus stale redirect denial; broken-image request plus accessible fallback; malformed API data; keyboard sponsor navigation; 375/768/1280 widths; an automated WCAG A/AA axe scan and skip link; visible-only impressions without scroll-back duplicates. External example.com page content is stubbed only in the navigation test; hosted/network smoke testing remains separate.

## CI strategy

.github/workflows/midterm-validation.yml runs on PRs, main pushes, v0.5.0 tag pushes and manual dispatch. A fast job checks locked installation, tests, lint and build. A required integration job then creates local Supabase without hosted secrets and runs the complete release-oriented suite. Sequential database/browser execution and one Chromium worker avoid shared-fixture races. The fixture is small; no multi-browser matrix or performance/load claim is added. Full-stack CI on PRs is retained because Lab 8 explicitly requires integrated evidence; build-only feedback is not enough.

The integration job uploads only synthetic test evidence, screenshots/traces and exact checked commit identity. It does not upload .env files, saved test-account passwords or local Supabase status output. A PR workflow can check GitHub's synthetic merge SHA, which is not automatically proof of main HEAD. CI must be rerun successfully after actual merges on the exact main commit selected for v0.5.0.

## Release checklist

| Gate | Evidence required | Initial status |
|---|---|---|
| Scope | Instructor resolution of locked Lab 7 and agreed essential scope | Pending |
| Review/integration | Substantive reviews, merges, main drift/conflicts resolved | Pending |
| Build/lint/unit | Actual current integrated check results | Passed locally; see docs/evidence/lab8/local-test-report.md |
| Database/RLS | Fresh migrations, fictional seed, positive/negative live tests | Passed locally; see docs/evidence/lab8/local-test-report.md |
| Failure paths | Happy path plus five required UI failures in production mode | Passed locally; see docs/evidence/lab8/local-test-report.md |
| Accessibility/layout/links | Axe results, responsive/keyboard tests, actual human limitations | Passed locally; see docs/evidence/lab8/local-test-report.md |
| Usability | Five real participants or documented instructor-approved alternative, three tasks and findings | Not conducted |
| Deployment | Hosted app from main using hosted dev database and verified environment/callback settings | No hosted database access |
| Smoke | Actual deployed /midterm in private window with browser/network observations | Not performed |
| Demo | Actual five-minute rehearsal/recording, clearly labeled prerecorded fallback if used | Not performed |
| Release | Exact-main-commit CI green, release notes/rollback reviewed, then v0.5.0 | No tag or release created |

Use v0.5.0-readiness.json as an honest manual evidence index. npm run check:release checks pending fields, local production test results, main/working-tree state and successful integration workflow for exact main HEAD. It never creates a tag or publishes a release. Manually recorded evidence is still subject to instructor/reviewer verification, not automatically true because a JSON field says complete.

Prepared files: release notes, deployment/rollback runbook, three-task usability protocol and blank results, five-minute demo outline, retrospective/reflection prompts. They are candidates/templates, not completed research or release artifacts. There is no need to block preparatory code on obtaining access, but external gates cannot be silently waived.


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
