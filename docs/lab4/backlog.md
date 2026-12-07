# Lab 4 — Proposed Week 8 backlog and traceability

All eight stories are proposals based on the fictional simulation in discovery.md. They are not validated customer requirements. Owners below are proposed task owners, not claims of completed work or accepted assignments. Ethan Franklin is the proposed implementation/documentation owner for this bounded contribution; Estevan Brown is the requested reviewer and has not yet accepted or approved. Team C confirms distribution and rotates facilitator, developer, test/accessibility lead, and documentation/release lead before execution. No work is attributed to Jacob or Nicholas without their participation.

S = one focused task; M = several related tasks; L = larger work that should be split. Estimates are relative, not promised durations. High = proposed Week 8 scope; Medium = deferred. Every story starts in Backlog. Existing prototype behavior is a baseline, not new Lab 4 implementation or proof that the story is Done.

| ID | User story | Priority | Estimate | Proposed owner | Sources / evidence type | MVP |
|---|---|---|---|---|---|---|
| US1 | As a prospective buyer, I want key listing facts together, so that I can compare available properties. | High | S | Ethan Franklin | P2; buyer persona is an inference from simulated role report; existing gallery baseline | Yes |
| US2 | As a local sponsor, I want my name, description, and link clearly labeled as sponsored, so that readers understand the placement. | High | S | Ethan Franklin | S2; simulated | Yes |
| US3 | As a property contributor, I want a preview before submission, so that I can check listing details before review. | High | M | Ethan Franklin | P3; simulated | Yes, manual preview |
| US4 | As a sponsor contributor, I want claims reviewed against supporting material, so that unsupported wording is held back. | High | M | Ethan Franklin | S3; simulated; separate reviewer is team design inference | Yes, manual review |
| US5 | As a content contributor, I want corrections reviewed and outdated content withdrawn, so that the public version stays current. | High | M | Ethan Franklin | P4, S4; simulated | Yes, manual version handoff |
| US6 | As a person viewing content by keyboard or on mobile, I want clear labels and usable controls, so that I can access listing and sponsor information. | High | M | Ethan Franklin | P6; simulated; viewer role inferred | Yes, verify existing UI |
| US7 | As a sponsor contributor, I want a privacy check before publication, so that private business and customer information is excluded. | High | S | Ethan Franklin | S6; simulated | Yes, manual check |
| US8 | As a team evaluator, I want agreed trial measures, so that I can assess usefulness without inventing success claims. | Medium | S | Ethan Franklin | P5, S5; simulated; evaluator role inferred | Deferred pending confirmation |

## Given / When / Then acceptance criteria

| ID | Proposed acceptance checks — not executed Lab 4 results |
|---|---|
| US1 | Given a valid fictional listing, when its public details are viewed, then price with USD context, location, bedrooms, bathrooms, square footage, and description are available together. Given rejected data, when rendering is attempted, then no public listing is produced. |
| US2 | Given an approved fictional sponsor associated with a listing, when the listing is viewed, then the sponsor name, description, and functional link are available with a visible Sponsored label. Given an unapproved sponsor, when preparing the public dataset, then it is excluded. |
| US3 | Given a synthetic draft with a deliberate typo, when the contributor previews it privately, then the draft is identifiable as unpublished and the typo can be corrected before review. Given no approval record, when preparing public data, then the draft is excluded. |
| US4 | Given an unsupported fictional sponsor claim, when the separate reviewer checks it, then it returns to Draft with a reason and is not published. Given support and completed review checks, when approved, then the exact content version and reviewer decision are recorded. |
| US5 | Given a published synthetic version and a proposed correction, when review is pending, then the approved public version remains unchanged. Given approval, when the manual handoff publishes the correction, then the public version matches the approved one. Given expired or withdrawn content, when the publisher removes it, then it is absent from the public view and the reason is recorded. |
| US6 | Given the pilot page, when using only Tab, Shift+Tab, Enter, and Space, then relevant controls/links work with visible focus. Given widths of 375, 768, and 1280 pixels, when viewing listings and sponsors, then content is readable without horizontal page scrolling or clipped controls. These checks do not establish complete accessibility compliance. |
| US7 | Given a fictional draft containing a clearly fake private-data marker, when the reviewer checks privacy, then publication is blocked until the marker is removed and the corrected version rechecked. No real sensitive information is used in the exercise. |
| US8 | Given the simulated accuracy/workload/inquiry indicators, when the team discusses evaluation, then it records proposed measures, unanswered questions, and confirmation status without inventing baselines, numerical targets, tracking consent, or outcomes. |

## Week 8 minimum viable product proposal

Use the existing validated gallery plus a documented, manually operated content review pilot for US1–US7. Reuse existing listing/sponsor presentation and validate it against these criteria. Preview can be a private document/local development preview; it must not publish unapproved content. Keep the authoritative five-record fixture intact: use a separate synthetic rehearsal dataset or document for lifecycle examples, validating any dataset before a public demo.

Deliver one listing and one sponsor review record showing approval or rejection, an approved correction, and a withdrawal/expiry case; keyboard/mobile evidence; and source-linked stories. Team review confirms scope and assigns a distinct reviewer/publisher before execution. No authentication system, production publishing interface, offer schema expansion, analytics service, live outreach, or persistent CMS is required for this proposal. US8 and real demand validation remain deferred. This lab defines the MVP; it does not claim the MVP has been implemented.

## GitHub Project

Required board columns: Backlog, Ready, In Progress, Review, Done.

Create eight cards with the exact US1–US8 titles and story/acceptance text above. Initially put all in Backlog; include owner proposal, priority, size, and source IDs in each description. Ready requires agreed scope, accepted owner, and testable criteria. In Progress means work actually began. Review requires an artifact and actual verification evidence. Done requires acceptance checks and the designated review. Do not mark proposals Done because documentation was written.

Board URL: https://github.com/users/ethanfranklinca/projects/1

Planning issue URL: https://github.com/EstevanB2392/neighborhood-listing-platform/issues/11

Ethan confirmed successful creation of all eight cards through Codespaces. The board uses Backlog, Ready, In Progress, Review, and Done. Team acceptance and MVP execution remain pending.
