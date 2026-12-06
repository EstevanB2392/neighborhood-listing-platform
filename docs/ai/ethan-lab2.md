# Ethan Franklin — Lab 2 provenance

## Request and decisions

Ethan supplied Lab 2's instructions and confirmed that all labs share the same repository. He requested complete changes and documentation before moving on while leaving the PR open for Estevan's review. ChatGPT / Codex generated the new gallery code, tests, workflow, and documentation for Ethan to review and commit.

| Tool | Prompt or request | Output used | Output rejected or limited | Verification | Commit reference |
|---|---|---|---|---|---|
| ChatGPT / Codex | Refactor Lab 2 using the supplied assignment and existing repository. Prepare the components and documentation while keeping Lab 1's pending PR separate. | Shared Property and Sponsor types; typed sample data; a gallery PropertyCard with semantic markup, stable IDs, purposeful alt text, a real details link, and a toggle button | Preserved the existing home page and its PropertyCard rather than replacing code that is being reviewed in another PR | Assistant checked image references, IDs, and original-file preservation. Browser rendering not tested | Add typed Lab 2 property cards and sample data |
| ChatGPT / Codex | Apply the supplied requirement for a reusable SponsorBanner with visible sponsorship identification and a business-specific link | A Sponsored label, typed sponsor props, and a descriptive link to a real details section | Used a clearly fictional sponsor rather than representing a real business relationship | Assistant checked the link target against the page source; browser activation not tested | Add labeled Lab 2 sponsor banner |
| ChatGPT / Codex | Apply the supplied requirements for labeled filters, responsive cards, focus styles, form errors, and actual verification evidence | Working filter logic, error messaging, results status, responsive gallery route, six logic tests, and a GitHub validation workflow | Did not claim browser accessibility, a Lighthouse score, lint success, build success, or a peer review without execution evidence | Six logic tests passed locally. Offline dependency install failed with ENOTCACHED. Lint/build/browser checks remain unverified; workflow results pending | Add Lab 2 filters, gallery, tests, and verification notes |

Commit references above are the exact intended commit titles, not invented hashes. After commits are created, GitHub's PR commit list provides their attributable hashes.

## Semantic review performed by ChatGPT / Codex

The supplied PropertyCard was inspected before generating the gallery. It used an article and a heading, but its image source was missing from the archive, the Favorite button only wrote to the console, and it had no facts list. The new gallery card includes a local illustration with explicit alt text, a facts list, a details link, and a toggle with aria-pressed. The gallery has one h1, h2 section headings, h3 property headings, labeled form controls, a validation message linked to its field, and focus-visible styles. These are source-level findings; browser behavior remains unverified.

Before/after implementation evidence and manual test procedures are recorded in `docs/lab2-verification.md`.

## Additional tool requirements

No Lab 2 Google AI Studio interface proposal or Gemini accessibility critique was supplied or executed during this session. The original Lab 1 entries do not substitute for those Lab 2 requirements. No such output is attributed to either service here.

### AI Studio prompt to execute

Propose TypeScript prop interfaces only for PropertyCard, SponsorBanner, and SearchFilters in a Next.js neighborhood property gallery. Include Property and Sponsor data types. Explain required versus optional fields. Do not generate component implementations, invent tool results, or include secrets.

### Gemini prompt to execute with the component source

Review this React component for semantic HTML, WCAG-oriented keyboard access, responsive behavior, and TypeScript safety. Return: issue, why it matters, smallest change, and a manual test. Do not claim compliance from code alone.

Record actual responses, accepted/rejected suggestions, and checks if those tools are used. Browser verification, Lighthouse findings, the additional tool interactions, and Estevan's substantive review remain outstanding.
