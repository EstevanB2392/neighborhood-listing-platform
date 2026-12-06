# AI Collaboration Log

## Original lab entries

| Tool | Prompt | Output Used | Output Rejected | Verification | Commit |
|---|---|---|---|---|---|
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
