# Ethan Franklin — Lab 4 AI provenance

Contributor: ethanfranklinca. Proposed branch: refactor/ethan-lab4, based on refactor/ethan-lab3. The supplied ZIP identifies Lab 3 commit 29794b9499e3d8011f38aec4172da890753a7f38. PRs #7–#9 are unmerged awaiting Estevan's review; Ethan reports all Lab 3 GitHub checks passed.

## ChatGPT / Codex

Request: use the supplied Lab 4 instructions and current Lab 3 ZIP to prepare a concise, attributable remediation. Ethan authorized our own clearly labeled fictional simulation and asked to finish efficiently. ChatGPT proposed eight discovery questions, authored twelve synthetic note summaries and four project facts, prepared the AI Studio prompt, reviewed actual Gemini/AI Studio responses pasted by Ethan, and prepared the discovery package, eight-story backlog, acceptance criteria, manual approval workflow, and planning-issue text.

Used: concise documents, role-based hypotheses, source-note IDs, explicit simulation and ownership boundaries, private real-note handling, and a small manual Week 8 pilot. Rejected: invented interviews/consent, peer approval, completed GitHub board/issue, numerical success targets, and unnecessary application changes. The simulation is AI-authored, not instructor-provided.

Verification performed by assistant: inspected supplied ZIP and finalized Lab 3 documentation; checked all eight stories for source IDs, owner proposals, estimates, priorities and Given/When/Then criteria; compared each AI Studio output line to the synthetic notes below; checked Gemini recommendations against the actual project scope. No application code changed and no new runtime/build/browser tests were run or needed for this documentation-only package. The actual repository upload, commit, board, issue, and peer review remain pending until Ethan completes them.

## Gemini — actual request and response review

Prompt supplied to Gemini:

“I am preparing CIS 3610 Lab 4 for a student neighborhood listing platform serving property professionals and local sponsors.

Review these eight discovery questions for leading wording, privacy concerns, and unsupported assumptions:
1. How do you currently prepare and share property listings or local business promotions?
2. Who needs to use that information, and what tasks are they trying to complete?
3. What information do you need before deciding that content is ready to share?
4. How is content reviewed, approved, corrected, or withdrawn today?
5. What difficulties, if any, arise in your current process?
6. How would you determine whether a platform like this was useful?
7. What accessibility needs or barriers should the project investigate?
8. What information should the platform avoid collecting or displaying, and why?

For each question, explain any concern and suggest a neutral revision where needed. Consider both stakeholder groups. Do not invent interview findings or assume that people want this product.

Also critique this proposed approach: minimal de-identified notes, no recording by default, voluntary participation, permission to skip questions or stop, and no outreach until both instructor approval and participant consent are obtained.

Flag any missing consent details. Do not contact anyone.”

Actual Gemini output was pasted by Ethan in this chat. This is a decision summary, not a verbatim response archive. Gemini recommended role-specific questions, observed rather than speculative audiences, non-assumptive review wording, channel-based success questions, device/readability wording rather than health disclosure, and privacy categories. It corrected consent timing: instructor approval first, recruitment next, informed consent before interview questions. It recommended purpose/reuse disclosure, access and retention terms, withdrawal handling, consent documentation, and reminders not to share confidential details.

Accepted these improvements. Rejected unsupported additions about student audiences and rental scope. We retained the established USD sale-property context and general local audiences. Q4 remains one broad lifecycle question to keep an eight-question guide; any review/update/removal probes are optional. Retention and withdrawal terms are explicitly proposed for future confirmation, not policies already approved by the instructor or promises already made to participants. No actual recruitment occurred.

## Google AI Studio — actual prompt

For CIS 3610 Lab 4, analyze the fictional discovery notes below.

These are AI-authored simulated interview notes for a classroom exercise, not statements from real people or instructor-provided personas. No outreach or real interview occurred. Preserve that distinction throughout.

Convert the notes into:
1. Themes with source-note IDs.
2. Uncertainties and questions requiring stakeholder confirmation.
3. Candidate requirements with source-note IDs.

Mark every inference explicitly. Do not invent quotes, research findings, stakeholder approval, or additional facts. Do not treat this simulation as validated customer demand. Keep the response under 600 words.

SIMULATED NOTES

P1. Currently prepares listing details in a spreadsheet and copies them into separate posts.
P2. Wants prospective buyers to see price, location, bedrooms, bathrooms, square footage, and property details together.
P3. Would like to preview a listing before requesting publication.
P4. Wants corrections reviewed before they replace published information and a way to withdraw outdated listings.
P5. Would judge a trial by whether listings stay accurate and publishing requires less repeated work; no numerical target was supplied.
P6. Describes mobile readability, clear labels, and keyboard operation as useful design considerations. No personal disability information was requested or provided.
S1. Currently shares business information and occasional offers through separate channels.
S2. Wants a business name, description, and clearly labeled sponsor link near relevant listings.
S3. Wants to preview wording and confirm claims before publication; unsupported claims should not appear.
S4. Wants expired offers removed and corrections reviewed before publication.
S5. Would judge a trial by relevant visits or inquiries; no tracking method or numerical target was agreed.
S6. Wants private phone numbers, customer information, and internal business terms excluded.

PROJECT FACTS — NOT INTERVIEW FINDINGS

F1. The existing classroom prototype has typed listing cards, filters, sponsor information, and strict runtime validation.
F2. Its Lab 3 fixture contains five fictional California properties with USD sale prices and two fictional sponsors. This fixture is not evidence of customer preferences or a production capacity limit.
F3. Content approval is a proposed workflow; an implemented approval system has not been established.
F4. The student team must define a small Week 8 MVP. Scope and ownership remain proposed until team review.

The sent prompt additionally headed P1–P6 “Property professional role” and S1–S6 “Local sponsor role.” Ethan was advised to use Low thinking; the actual setting/model was not independently observed. No structured-output schema was required.

## AI Studio response — line-by-line source verification

Ethan pasted the actual response. The table records each substantive output item in response order; summaries below are not verbatim quotations.

| Output item | Source comparison and decision |
|---|---|
| Opening simulation disclaimer | Accurate: entire source is synthetic; retained. |
| Theme: fragmented manual workflows | P1 supports manual copying; S1 supports separate channels, not necessarily manual work. Retain fragmentation; do not claim manual copying by sponsors. |
| Theme: consolidated presentation | P2 and S2 directly support presentation requests within the simulation. Retained. |
| Theme: preview and content lifecycle | P3, S3, P4, S4 support preview, corrections, claims, withdrawal/expiry. Retained. |
| Theme: trial evaluation | P5, S5 support suggested indicators and lack of targets/tracking. Sponsor visits/inquiries are not purely qualitative measures; no existing metrics inferred. |
| Theme: usability/accessibility | P6 supports mobile readability, labels and keyboard operation. Retained without compliance claim. |
| Theme: privacy | S6 supports sponsor privacy categories. Do not attribute a property-professional privacy answer. |
| Uncertainty: demand | Correct; real demand unconfirmed. Retained. |
| Uncertainty: review ownership and rejection | F3 plus P4/S3/S4 motivate questions, not established stakeholder decisions. Retained as questions. |
| Uncertainty: measures/tracking | P5/S5 do not provide targets or methods. Retained as open questions; no tracking implemented. |
| Uncertainty: relevance/labeling | S2 leaves matching criteria and exact wording open. Retained. |
| Uncertainty: scope/owners | F4 requires team confirmation. Retained; owner names are proposals. |
| Uncertainty: accessibility scope | P6 is not a full standard. Retained as scope question; does not waive course accessibility expectations. |
| CR1: combined listing view | P2 supports display. Workload-reduction inference from P1 is unproven: reject it as an outcome claim; display alone does not remove duplicate entry. |
| CR2: labeled sponsor placement | S2 supports candidate presentation. Relevance criteria remain open. |
| CR3: preview | P3/S3 support preview. Retained as proposed requirement, manual for pilot. |
| CR4: review/removal | P4/S4 support lifecycle needs. Proposed implementation/workflow inference is labeled and not claimed implemented. |
| CR5: sensitive-data exclusion | S6 supports goal. Use a manual reviewer check; do not promise automatic detection of all sensitive content. |
| CR6: mobile/keyboard/labels | P6 supports goal. Concrete checks are team design choices, not quotations or completed tests. |

No fabricated stakeholder claim is accepted. Residual uncertainties are recorded in discovery.md. Personas and user stories are ChatGPT-authored proposals grounded in synthetic notes, with inferred buyer/viewer/evaluator roles labeled.

## Contribution and remaining evidence

Prepared commit title: Add concise Lab 4 simulated discovery and MVP planning.
Commit reference: locate this exact title in the Lab 4 PR; no SHA is invented before commit. This entry is included in that commit.

GitHub Project, eight actual cards, planning issue, PR URL, peer review, team role decisions and any later changes require actual GitHub actions. No live deployment is required for these documentation changes. Lab 4 document checks do not replace future MVP acceptance testing.

## GitHub planning follow-up

PR: https://github.com/EstevanB2392/neighborhood-listing-platform/pull/10

Project: https://github.com/users/ethanfranklinca/projects/1

Planning issue: https://github.com/EstevanB2392/neighborhood-listing-platform/issues/11

Initial documentation commit: 8719424. Ethan confirmed that the Codespaces script created eight source-linked cards after authorizing Project access. ChatGPT supplied the script and this issue/link update. The script used existing backlog stories and acceptance criteria. The initial attempt could not access the private project and created no cards. Peer approval, team role acceptance, and MVP implementation remain pending.

Follow-up commit: Record Lab 4 project board and planning issue.
