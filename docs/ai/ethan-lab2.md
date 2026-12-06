# Ethan Franklin — Lab 2 provenance

Repository: https://github.com/EstevanB2392/neighborhood-listing-platform

Pull request: https://github.com/EstevanB2392/neighborhood-listing-platform/pull/8

Branch: `refactor/ethan-lab2` · Contributor: `ethanfranklinca`

## Individual contribution

Ethan uploaded and committed shared types, three sample properties, a gallery PropertyCard, SponsorBanner, SearchFilters, responsive gallery route, filter tests, and verification documentation. The implementation was generated with ChatGPT / Codex. Ethan obtained and assessed the AI Studio proposal and Gemini critique, ran the gallery in Codespaces, and performed the browser checks recorded below. The original home page and its PropertyCard were preserved so the Lab 1 PR could remain separate.

## Tool decisions

| Tool | Prompt / request | Output used | Output rejected or limited | Verification | Commit reference |
|---|---|---|---|---|---|
| ChatGPT / Codex | Refactor Lab 2 using the supplied assignment and repository; prepare changes and documentation while keeping Lab 1 separate. | Typed property cards, stable sample IDs, explicit illustration alt text, facts lists, meaningful links, and a working favorite toggle. | Did not replace the existing home page or present fictional listings as real properties. | Source and SVG checks; six filter logic tests passed; Ethan confirmed card/image rendering, favorite keyboard activation, and details links. | Add typed Lab 2 property cards and sample data; PR #8 |
| ChatGPT / Codex | Apply the requirement for a reusable SponsorBanner with visible sponsorship identification and a business-specific link. | Sponsored label, typed sponsor props, descriptive link, and a real same-page details destination. | Used a clearly fictional sponsor rather than implying a real endorsement. | Ethan confirmed the sponsor label and tested the sponsor link with keyboard activation. | Add labeled Lab 2 sponsor banner; PR #8 |
| ChatGPT / Codex | Apply the requirements for filters, responsive layout, focus, form errors, and actual verification evidence. | Labeled form, combined filters, invalid-budget handling, status text, /lab2 route, logic tests, and CI workflow. | Did not infer accessibility compliance from source inspection or fabricate test results. | GitHub check passed filter tests, lint, and production build. Ethan reported passing browser checks at 375px, 768px, and 1280px and a Lighthouse accessibility score of 100. | Add Lab 2 filters, gallery, tests, and verification notes; Add automated Lab 2 validation; PR #8 |
| Google AI Studio | Propose interfaces only for Property, Sponsor, PropertyCardProps, SponsorBannerProps, and SearchFiltersProps; explain required and optional fields. Full prompt below. | Accepted the proposed core listing/sponsor fields and cities/onApply props as confirmation of the component boundaries. | Kept imageAlt, property description, and sponsor description required because the implementation renders them. Kept maxPrice as number or null rather than an optional number. Did not add unused priority, className, or initialFilters props. | Compared the response with src/types/index.ts and the component props. Existing types and components passed the GitHub production build; no change was needed to adopt optional fields. | Document completed Lab 2 verification and tool decisions; PR #8 |
| Gemini | Review the supplied components for semantics, keyboard access, responsive behavior, and TypeScript safety; give issue, reason, smallest change, and manual test. Full prompt below. | Used the critique to check shared field requirements, budget parsing, meaningful labels, link targets, focus, and responsive layouts. | Did not add duplicate finite/positive checks: parseMaxPrice already trims blank input and rejects nonpositive and nonfinite values. Did not make optional wording or ARIA description-order suggestions into code changes without an observed defect. | Checked the omitted helper and shared types against the critique; six logic tests cover the budget edge cases. Ethan verified error focus, links, favorite behavior, responsive columns, and reported Lighthouse accessibility 100. | Document completed Lab 2 verification and tool decisions; PR #8 |

Commit titles above refer to real contribution groups in PR #8. The final documentation title refers to the commit containing this update; no hash is invented for a commit that has not yet been created.

## AI Studio prompt

```text
Propose TypeScript interfaces only for Property, Sponsor, PropertyCardProps, SponsorBannerProps, and SearchFiltersProps in a Next.js neighborhood property gallery.

Properties have: id, address, city, price, bedrooms, bathrooms, imageUrl, imageAlt, and description.
Sponsors have: id, name, description, and href.
Filters use: city, minimum bedrooms, and an optional maximum price.
SearchFilters receives available cities and an onApply callback.

Explain which fields should be required versus optional and why. Do not generate component implementations or claim that any tests passed.
```

The response made imageAlt and descriptions optional, proposed optional customization props, and used an optional maximum price. Those differences were considered explicitly; the existing stricter data contract and null representation were retained.

## Gemini prompt

The five supplied files were the gallery PropertyCard, SponsorBanner, SearchFilters, ListingGallery, and /lab2 page.

```text
Review these React components for semantic HTML, WCAG-oriented keyboard access, responsive behavior, and TypeScript safety.

For each finding, return:
1. Issue
2. Why it matters
3. Smallest useful change
4. A manual browser test

Check heading order, image alt text, form labels and error messaging, visible keyboard focus, favorite-button pressed state, sponsor identification, and the 375px/768px/1280px layouts.

Distinguish confirmed source-level findings from behavior that requires browser testing. Do not claim accessibility compliance or invent test results. Avoid changes that add complexity without solving a specific issue.
```

Gemini had not received src/types/index.ts or src/lib/lab2-filters.ts. Its parsing/type concerns were conditional on code outside its input, not demonstrated defects. ChatGPT / Codex checked those files before recommending any changes. The critique also noted repeated address text, optional error-description ordering, and native hash-link focus behavior; existing markup was retained and the requested browser paths were tested.

## Verification and issue resolution

The assistant's offline installation failed with ENOTCACHED after an earlier online attempt encountered HTTP 403. These environment limitations were later supplemented by a successful GitHub Actions run: locked installation, filter tests, lint, and production build all passed, as shown in Ethan's screenshot.

Ethan ran /lab2 in Codespaces and reported the checks in [Lab 2 verification](../lab2-verification.md) as passing. A hydration warning showed Grammarly-injected body attributes. Ethan changed Grammarly's site access and reopened the page; the warning disappeared. No application code or hydration-warning suppression was added for this extension issue.

Ethan reported a Lighthouse accessibility score of **100** after being instructed to run a desktop accessibility audit. The numerical score is user-reported; an exported Lighthouse report was not supplied in this conversation. The score applies to that tested page/run and is not a claim of complete WCAG conformance.

## Team review

Estevan's independent substantive review remains pending. He must identify one strength, one risk, and one recommendation he actually tested before merge. No review, approval, role rotation, or pair testing session is invented in this log. Instructor pdt605 already has access, as confirmed by Ethan.
