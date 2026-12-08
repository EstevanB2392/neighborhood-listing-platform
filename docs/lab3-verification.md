# Lab 3 verification

Branch: refactor/ethan-lab3

## Automated checks

The Codespaces command runner reported:
PASS: all Lab 3 command checks completed

Passed checks:
- Generated TypeScript matches the canonical JSON Schema.
- All five seed properties and both sponsors pass runtime validation.
- The valid fixture passes.
- Missing ID, negative price, bad ZIP, and unknown-field fixtures fail for their expected reasons.
- Lab 2 filter tests and Lab 3 contract tests pass.
- Lint passes.
- Production build passes.

Actual command output and validator errors are preserved in:
- docs/evidence/lab3/check-results.json
- docs/evidence/lab3/runtime-validation.json

The first build exposed a TypeScript narrowing error in the property validator. Using Ajv's typed compile method corrected the declaration while retaining runtime validation. The complete check runner passed afterward.

## Browser checks

Ethan reported that all six requested checks passed in Codespaces:
1. /lab3 reports five properties, two sponsors, and seven relationships.
2. Filters and the Favorite toggle work.
3. Property links reach matching details with square footage, amenities, and sponsor names.
4. Five voice-response summaries appear.
5. /lab3/rejected shows the missing-ID error and no cards, sponsor banners, or voice summaries.
6. Reloading both pages produces no reported console errors.

These are user-reported browser results. No Lab 3 Lighthouse score or screen-reader audit is claimed.

## Structured-output evidence

Three raw AI Studio attempts are preserved under data/generated.
The first two failed because the generation setting forced a response string.
Correcting that setting produced the direct dataset accepted by the strict validator.
No listing values were silently repaired and the canonical schema was not weakened.
Screenshots are under docs/evidence/lab3.

## Design and provenance

Decision record: docs/adr/001-data-contract.md
Individual tool entries: docs/ai/ethan-lab3.md
Central index: docs/ai-log.md

## Review

Implementation and verification are ready for Estevan's substantive review.
This branch depends on Lab 2; merge Lab 2 before Lab 3.
Reviewer comments and approval are not claimed in advance.
