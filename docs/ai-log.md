# AI Collaboration Log

## Original lab entries

| Tool | Prompt | Output Used | Output Rejected | Verification | Commit |
|---|---|---|---|---|---|
| ChatGPT / Codex — Ethan Franklin, Lab 3 | Implement strict schema, generated types, runtime boundary, tests, and validated UI. | Canonical schema, validator, seed/fixtures, gallery, and ADR. See [individual log](ai/ethan-lab3.md). | No invented results, client records, or peer review; rejected malformed wrappers. | Generated-type consistency, Ajv validation, tests, lint, and build passed in Codespaces; Ethan reported all six browser checks passing. See [verification](lab3-verification.md). | Lab 3 commits on refactor/ethan-lab3 |
| Google AI Studio — Ethan Franklin, Lab 3 | Generate five fictional records from schema; correct the response-schema wrapper setting and regenerate. | Preserved three raw attempts and accepted the validated direct dataset. | Rejected response-string wrappers; did not silently edit output or weaken the canonical schema. | Raw errors and successful strict validation preserved under data/generated. | Add Lab 3 schema and structured-output evidence |
| Gemini — Ethan Franklin, Lab 3 | Critique normalization, business rules, schema enforcement, relationships, and examples. | Sponsor catalog, derived join pairs, controlled amenities, ID/reference checks, documented assumptions. | Unknown-field example contained no extra key; actual fixture adds hoa_monthly. | Valid fixture and four invalid cases verified with Python; Node tests prepared for application checks. | Add Lab 3 runtime validation and boundary tests |
| ChatGPT / Codex — Ethan Franklin, Lab 2 | Refactor Lab 2 using the supplied requirements and repository; keep Lab 1 separate. | Typed cards, sponsor banner, working filters, responsive /lab2 gallery, tests, and CI workflow. See [individual entries](ai/ethan-lab2.md). | No invented tool outputs, peer review, or claims of complete accessibility compliance. | Six logic tests passed; GitHub tests/lint/build passed; Ethan reported browser checks passing and Lighthouse accessibility 100. Grammarly warning resolved through extension site access. See [test notes](lab2-verification.md). | PR #8; component commits and Add automated Lab 2 validation |
| Google AI Studio — Ethan Franklin, Lab 2 | Propose interfaces only for Property, Sponsor, and component props; explain required versus optional fields. | Confirmed core fields and cities/onApply component boundaries. | Retained required alt text/descriptions and null budget limit; omitted unused optional customization props. | Compared proposal with implemented types and props; GitHub production build passed. Full prompt and decisions in [individual entries](ai/ethan-lab2.md). | PR #8; Document completed Lab 2 verification and tool decisions |
| Gemini — Ethan Franklin, Lab 2 | Critique supplied components for semantics, keyboard access, responsive behavior, and TypeScript safety; give manual tests. | Used findings to verify parsing, required fields, focus, links, and layouts. | Rejected duplicate parsing checks because the existing helper already trims and validates; retained markup without an observed defect. | Helper logic tests passed; Ethan reported browser paths and responsive checks passing and Lighthouse accessibility 100. Full prompt and decisions in [individual entries](ai/ethan-lab2.md). | PR #8; Document completed Lab 2 verification and tool decisions |
| ChatGPT | Explain in plain language why Next.js, TypeScript, and Tailwind CSS are a good stack for a neighborhood property listing platform. Briefly explain what each technology does and how they work together. | Used the explanation that Next.js provides application structure, TypeScript provides type checking, and Tailwind CSS provides responsive styling. | None. | Compared the explanation with the project requirements and Next.js setup options. | ba4a1e8 |
| Gemini | Explain in plain language why Next.js, TypeScript, and Tailwind CSS are a good stack for a neighborhood property listing platform. Briefly explain what each technology does and how they work together. | Used Gemini's examples of property data, responsive cards, SEO, and server rendering to understand how the stack could support a property platform. | Did not use the extra database and implementation suggestions because they were outside the current starter-app requirements. | Compared Gemini's response with ChatGPT's response and the Lab 1 requirements. | ba4a1e8 |
| Google AI Studio | Act as a senior teaching assistant. Propose a minimal Next.js App Router + TypeScript + Tailwind starter for a neighborhood property platform. Give a file plan, terminal commands, accessibility requirements, and a verification checklist. Do not give me a giant code dump. Do not include or invent credentials or secrets. | Used the recommendations for semantic HTML, descriptive image alt text, keyboard accessibility, and verification. | Rejected the suggested `--no-src-dir` setup because Lab 1 explicitly requires a `src` directory. Also did not install the additional suggested libraries because they were not required for the starter. | Configured create-next-app manually with TypeScript, ESLint, Tailwind CSS, App Router, and a `src` directory. Started the development server and verified the page returned HTTP 200. | ba4a1e8 |



### Comparison of ChatGPT and Gemini

1. ChatGPT emphasized the responsibilities of each technology and how they work together. Gemini emphasized examples such as property data, responsive cards, SEO, and server rendering.
2. Gemini included additional database and implementation suggestions that were outside the starter requirements. ChatGPT's explanation was used for the basic stack overview.

## Ethan Franklin — Lab 1 remediation

Estevan Brown and Ethan Franklin worked together in Discord calls during the original labs, with Estevan making the original commits. The original entries and commit history are preserved. This section records Ethan's remediation work separately.

| Tool | Prompt | Output Used | Output Rejected | Verification | Commit |
|---|---|---|---|---|---|
| ChatGPT / Codex | Asked for help refactoring the existing labs to satisfy the individual attribution and collaboration protocol. Supplied the protocol, Lab 1 instructions, repository URL, and repository ZIP. | Used the generated changes to restore the three required feature cards, preserve the sample listing, add its missing placeholder image, improve headings and page metadata, and repair setup and verification documentation. Uploaded the six changed files through Ethan's GitHub account and opened PR #7. | Kept the original commit history and prior log entries. Did not describe planned sponsor and voice features as implemented. Did not claim that unperformed tests passed. | The assistant inspected the source, parsed the SVG, and confirmed files outside the six changed paths matched the supplied ZIP. Dependency installation failed with HTTP 403, preventing lint and local build verification. Vercel reported the deployment as Ready. Preview browser checks were not performed because Ethan could not access the preview. | 551ab26 |

### Contribution and review

- Contributor account: ethanfranklinca.
- Branch: refactor/ethan-lab1.
- Pull request: https://github.com/EstevanB2392/neighborhood-listing-platform/pull/7
- Remediation commit: 551ab26.
- Changes cover README.md, docs/ai-log.md, src/app/page.tsx, src/app/layout.tsx, src/components/PropertyCard.tsx, and public/property-placeholder.svg.
- Instructor pdt605 already has repository access.
- Estevan's substantive peer review remains pending.

### Verification status

| Check | Result |
|---|---|
| Source and archive inspection | Completed by the assistant |
| Placeholder SVG XML parsing | Passed |
| Files outside the six changed paths | Confirmed unchanged against the supplied ZIP |
| Dependency installation in the assistant environment | Blocked by package registry HTTP 403 |
| Lint | Unverified; dependencies unavailable |
| Local production build | Unverified; dependencies unavailable |
| Vercel deployment status | Reported Ready in the PR deployment comment |
| Preview page, browser console, responsive layout, and keyboard checks | Unverified; preview access unavailable |
| Partner review | Pending |

The Ready deployment status does not establish that lint or browser checks passed. Outstanding verification and peer review must be resolved before the remediation is considered fully complete.

