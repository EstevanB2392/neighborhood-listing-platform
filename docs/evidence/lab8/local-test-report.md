# Lab 8 local test report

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
