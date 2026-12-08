# Five-minute demo outline and individual reflection — preparation

Rehearsal/recording status: not performed. Exact release SHA, deployed URL and actual duration: pending. Do not claim this outline is a recorded demo. If services fail, use a real prerecorded fallback labeled as prerecorded with its date and tested commit; none is supplied here.

| Time | Demonstration |
|---|---|
| 0:00–0:35 | Explain the neighborhood browsing problem, two contributor groups and fictional-data scope. Do not claim validated customer demand. |
| 0:35–1:45 | Open /midterm on the real target; filter Pasadena/$800,000, inspect details, clear filters and favorite Echo Way. Explain favorite lifetime. |
| 1:45–2:40 | Show exact ZIP, explicit coverage and Community message; point out Sponsored and follow the validated sponsor link. Explain that no caller identity determines selection. |
| 2:40–3:20 | Explain Next server routes, Supabase tables/RLS, public projection and protected service credentials without showing secrets. |
| 3:20–4:25 | Show actual exact-commit CI, clean migration/RLS report and failure/browser evidence. Demonstrate one safe failure and recovery. Distinguish automated accessibility checks from human usability. |
| 4:25–5:00 | State actual usability findings/fixes, honest release limitations and next step. Identify Lab 7 status accurately; do not imply approval to omit it. |

## Ethan's individual contribution and technical reflection

I integrated the database-backed property view, existing filters and
contextual sponsor placements into /midterm. I added response validation,
an accessible image fallback, production browser tests and full-stack CI.
I verified the candidate with 44 unit tests, 37 live checks and 13 browser
tests, including the required failures.

My first browser run exposed ambiguous alert selectors: Next.js adds a
route announcer with the same ARIA role. I scoped the assertions to main
content and reran the full suite without removing the error checks.

I did not add click-event storage from the AI review's happy-path
description. Safe redirects are tested separately, and additional tracking
was unnecessary data collection for the required impression feature.

I kept local test success separate from release readiness. Hosted access,
real usability evidence, reviewed main integration and Lab 7 scope still
need resolution. My implementation is attributable through the commit
titled “Prepare Lab 8 integration, production tests and release evidence”.

## Team retrospective prompts

Record actual participants and agreed roles only. What worked? Which failure escaped earlier checks? Which evidence was hardest to reproduce? What concrete improvement has an owner and next step? What remains outside release scope? No completed team retrospective is claimed.
