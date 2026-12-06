# Lab 2: component gallery and verification

## Scope and hierarchy

Visit `/lab2` on the development server or deployment for this branch. The original home page and PropertyCard are preserved so this work can be reviewed independently of Lab 1. The gallery's PropertyCard is in `src/components/lab2/PropertyCard.tsx`; all gallery components use shared types from `src/types/index.ts`.

- Lab2Page
  - ListingGallery
    - SearchFilters
    - Responsive listing grid
      - PropertyCard, repeated using stable IDs
  - SponsorBanner
  - Linked property details
  - Linked sponsor details

Property data requires every field used by the card and details view, including explicit image alt text. Sponsor data requires a business name, description, and link destination. Maximum price is optional and represented as null; no essential display fields are optional.

All data is fictional. Favorites use component state and reset if a card is unmounted by filtering or the page is reloaded. Sponsor and property links target actual sections on this page.

## Changes and rationale

| Previous supplied implementation | Gallery implementation | Reason |
|---|---|---|
| One property rendered directly on the home page | Three typed properties rendered with stable keys | Demonstrate reusable components and list rendering |
| Sample image file absent | Dedicated SVG placeholder with explicit illustration alt text | Avoid a missing image and misleading photographic description |
| Favorite only logs a message | Favorite toggles a pressed state and visible text | Make the control perform a visible action |
| No filters | Labeled form, select controls, maximum price, submit button | Provide a keyboard-oriented search interface |
| No sponsor component | Visible Sponsored label and business-specific link | Make sponsorship and destination explicit |
| Single card | One column by default, two from 768px, three from 1280px | Match the required layout breakpoints |

## Executed checks

The assistant ran `node --test tests/lab2-filters.test.mjs` with Node v24.22.3: **6 tests passed, 0 failed**. Coverage includes default results, combined filters, inclusive budget boundary, empty results, blank budgets, valid decimal budgets, and rejection of nonpositive or nonfinite budgets. These are logic tests, not browser accessibility tests.

The assistant parsed the SVG XML, checked sample IDs, checked local image and anchor references, and compared all original files except docs/ai-log.md byte-for-byte with the supplied ZIP. Only new files and a new central log row are included.

An offline dependency installation attempt failed with ENOTCACHED for zod-validation-error. The earlier online install attempt for the same supplied lockfile failed with HTTP 403. Lint, build, browser checks, and Lighthouse were not executable in this environment and are not reported as passing.

## Automated checks on GitHub

`.github/workflows/lab2-validation.yml` runs on pull requests and supports manual dispatch. It installs locked dependencies, runs the filter tests, runs lint, and builds the production application on Node 24. Inspect the actual run results before recording a pass. GitHub Actions availability and successful package installation have not been established here.

## Browser verification procedure and current status

These steps have NOT been executed. A source inspection does not establish WCAG compliance.

| Check | Procedure and expected behavior | Actual result |
|---|---|---|
| Keyboard | Use Tab and Shift+Tab from the skip link through filters, card links/buttons, and sponsor link; focus remains visible | Not run |
| Filter submission | Select Los Angeles and 3+ bedrooms, enter 725000, then press Enter; only 123 Elm Street remains | Not run |
| Invalid budget | Enter -1 and submit; focus returns to maximum price, the field is marked invalid, and a message explains the correction | Not run |
| Empty results | Select Pasadena and set maximum price to 800000; an explanatory empty state appears | Not run |
| Favorite | Use Space or Enter on Favorite; pressed state and visible label toggle | Not run |
| Links | Activate property and sponsor links; each reaches the matching details section | Not run |
| Responsive | At 375px show one column, at 768px two, at 1280px three, without horizontal scrolling | Not run |
| Console | Reload /lab2 and inspect browser console and terminal output | Not run |
| Lighthouse | Run an accessibility audit on /lab2 and record the actual score and specific findings | Not run; no score claimed |

To run locally after cloning and checking out the branch:

```bash
npm ci
node --test tests/lab2-filters.test.mjs
npm run lint
npm run build
npm run dev
```

Open http://localhost:3000/lab2. Browser keyboard, responsive, and Lighthouse evidence remain required even when automated logic tests pass.

## Partner review

Before merging, Estevan must independently identify one specific strength, one risk, and one recommendation he actually tested. Approval alone is not a record of those findings. Driver/navigator role rotation has not been documented for this remediation; do not invent a session or review.
