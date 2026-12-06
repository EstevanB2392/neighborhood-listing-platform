# Lab 2: component gallery and verification

Repository: https://github.com/EstevanB2392/neighborhood-listing-platform

Pull request: https://github.com/EstevanB2392/neighborhood-listing-platform/pull/8

Branch: `refactor/ethan-lab2` · Gallery route: `/lab2`

## Scope and hierarchy

The original home page and PropertyCard are preserved. The gallery uses its own components in src/components/lab2 and shared domain types in src/types/index.ts.

- Lab2Page
  - ListingGallery
    - SearchFilters
    - Responsive listing grid
      - PropertyCard, repeated using stable IDs
  - SponsorBanner
  - Linked property details
  - Linked sponsor details

Property fields are required because the cards and detail sections use them, including explicit illustration alt text and descriptions. Sponsor name, description, and destination are required. Maximum price uses null for no limit. All sample listings and the sponsor are fictional. Favorite state lasts while a card remains mounted; filtering it out or reloading resets that state.

## Before and after

| Supplied implementation | Lab 2 gallery implementation | Reason |
|---|---|---|
| One listing on the home page | Three typed listings rendered with stable IDs | Reusable components and list rendering |
| Referenced image absent from archive | Local illustration with explicit placeholder alt text | Avoid missing images and misleading descriptions |
| Favorite only logged a message | Pressed-state toggle and visible label change | Give the button an observable function |
| No filters | Labeled city/bedroom controls and optional maximum price | Provide working search with validation |
| No sponsor banner | Sponsored label and business-specific link | Identify sponsorship and destination |
| No listing grid | 1/2/3 columns at the required widths | Responsive layout |

## Automated results

| Check | Actual result | Evidence |
|---|---|---|
| Filter logic | 6 tests passed, 0 failed in the assistant environment; GitHub filter-test step also passed | Node test output and GitHub validate screenshot supplied by Ethan |
| Locked dependency installation | Passed on GitHub | Successful Install locked dependencies step |
| Lint | Passed on GitHub | Successful Lint step |
| Production build | Passed on GitHub | Successful Production build step |
| Static checks | SVG XML parsed; sample IDs, local image reference, detail anchors, and grid classes checked | Assistant source inspection |
| Original source preservation | Original files outside docs/ai-log.md matched the supplied archive | Assistant byte comparison |

The successful validate job completed in 1m25s. Initial assistant dependency installation was blocked; that failure is preserved in the provenance log rather than misreported as a successful local build.

Tests cover all/default results, combined city/bedroom/budget filters, an inclusive price boundary, empty results, blank/whitespace budgets, decimal budgets, and rejection of zero, negative, nonnumeric, and infinite budgets.

## Browser checks reported by Ethan

Environment: the /lab2 development page served by GitHub Codespaces, viewed in Microsoft Edge. Results below record Ethan's reports during this conversation; the assistant did not operate the browser.

| Check | Observed result reported by Ethan |
|---|---|
| Initial content | Three cards, their illustrations, and the Sponsored banner appeared |
| Combined filters | Los Angeles + 3 or more bedrooms + maximum price 725000 left only 123 Elm Street |
| Invalid budget | Submitting -1 displayed an error and returned focus to the price field |
| Clear filters | All cities + Any bedrooms + blank maximum price restored all three cards |
| Favorite keyboard interaction | Tab reached the button with visible focus; Space changed Favorite to Favorited and back |
| Property details link | Tab and Enter reached the matching details section |
| Sponsor link | Tab and Enter reached the Community Market details section |
| 375px width | One property column, no reported clipping or sideways scrolling |
| 768px width | Two property columns, no reported clipping or sideways scrolling |
| 1280px width | Three property columns, no reported clipping or sideways scrolling |
| Console/hydration issue | Warning disappeared after Grammarly site access was changed and the page reopened |
| Lighthouse accessibility | Ethan reported 100 after being instructed to run the desktop accessibility audit |

The browser reports cover the interactions listed above; no screen-reader session or exhaustive assistive-technology certification is claimed. No Lighthouse failures were reported, and no exported audit report was supplied. A score of 100 does not establish complete WCAG compliance.

## Extension warning diagnosis

The hydration error showed data-new-gr-c-s-check-loaded and data-gr-ext-installed on body. These attributes were injected by Grammarly. Turning off suggestions alone did not remove the injection. Ethan changed the extension's site access to On click and reopened the forwarded page; he reported the error was gone. Application markup was not altered to hide the warning.

## Reproduce

```bash
npm ci
node --test tests/lab2-filters.test.mjs
npm run lint
npm run build
npm run dev
```

Open /lab2 on the local or forwarded server. The workflow .github/workflows/lab2-validation.yml runs tests, lint, and build on PRs. Browser and Lighthouse checks above were completed against Codespaces, not the inaccessible Vercel preview or a post-merge production deployment.

## Peer review and submission

Ethan's implementation, tool decisions, and recorded verification are ready for peer review. Estevan must independently document one strength, one risk, and one tested recommendation, and any requested changes must be addressed before merging. Review feedback is not prewritten or attributed to him here.

Submission references: repository and PR URLs above; demonstrate route /lab2. Individual tool entries are in docs/ai/ethan-lab2.md and indexed in docs/ai-log.md. Instructor pdt605 already has access, as confirmed by Ethan.
