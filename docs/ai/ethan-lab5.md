# Ethan Franklin — Lab 5 AI provenance

Contributor: ethanfranklinca. Branch: feature/database, proposed from refactor/ethan-lab4. This is completion of missing Lab 5 work. No review, partner role rotation, or historical contribution is invented.

## Actual order and accepted work

ChatGPT inspected the supplied Lab 3 ZIP and current remote-branch filename inventory, then the supplied exam/services-booking-eval ZIP. It found a permissive properties-only prototype and a separate services/bookings subsystem, not a complete Lab 5. Ethan authorized finishing missing work rather than extensive refactoring. Ethan reported no hosted Supabase access and Docker 29.9.2-2 in Codespaces. ChatGPT proposed a dedicated local Supabase project and prepared a migration, fictional seed, server-only routes, strict validation, read UI, meaningful live tests and this documentation. No full exam-branch merge is claimed.

## AI Studio prompt and response

Prompt: “Propose one numbered PostgreSQL migration for CIS 3610 Lab 5 using local Supabase. Return SQL followed by a short explanation. Use fictional data and credential placeholders only.”

The supplied detail required profiles (auth.users owner/admin), properties (UUID, owner, address/city/state/ZIP, nonnegative USD sale price/counts, positive area, description, draft/pending/approved, timestamps), sponsors (UUID, owner, name/description, HTTPS URL, active false, timestamps), property_sponsors (composite primary key/FKs), and inquiries (UUID, property/sender/message/time). It requested primary/foreign keys, nullability, checks, indexes and intentional deletes; RLS on every table and least privilege; public approved/active reads and joins requiring both; owner-only drafts/inactive insert/update; no client changes to approval, ownership, identifiers or creation time; protected profiles with no self-admin; inquiry sender/approved-target checks and sender/owner reads; trusted association administration; verified server-only admin elevation; no unnecessary SECURITY DEFINER; clean database; test plan for anonymous/owner A/owner B/service role, including self-approval, transfer, approved edits, escalation and private inquiry access.

Ethan provided the actual AI Studio response as Pasted markdown(1).md, preserved verbatim in lab5-ai-studio-response.md. Used its five-table structure, direct nonrecursive RLS expressions, role boundaries, separate public/owner read policies and column-restricted writes. Revised blanket account deletion cascades, weak ZIP/URL checks, client-writable updated_at, unconstrained INSERT columns and lack of transactional DDL. Price/count limits are documented decisions rather than customer findings.

## Gemini critique prompt and actual response

Prompt: “Review this PostgreSQL schema and RLS plan as a defensive database engineer for CIS 3610 Lab 5. Identify privilege escalation, ownership, validation, and cascade risks. Give executable SQL tests using placeholders for user IDs and credentials.”

The prompt explicitly requested checks for owner approval/activation/transfer/approved edits, profile escalation, inquiry privacy, approved-and-active public joins, cross-table recursion, grants, PostgreSQL NaN/infinity, ZIP/HTTPS rules, database-maintained timestamps and cascade risks. Planned changes were transaction, owner RESTRICT, join cascades, five-digit ZIP, validated HTTPS, updated_at trigger, token-scoped RLS routes, stored admin verification before a separate service client, explicit GET columns, strict POST/PATCH and safe errors. Ethan pasted the actual response in chat; this file summarizes its findings rather than pretending to preserve a raw Gemini export.

Accepted: ownership RESTRICT, trigger-managed timestamps without client grants, stronger field checks, explicit owner/admin boundaries and independent denial cases. Retained the already sound explicit approved/active join checks and column-level grants; did not add unnecessary policy complexity.

Corrected/rejected:
- Gemini stated numeric NaN >= 0 is false. PostgreSQL sorts numeric NaN above all non-NaN values, so that claim is false. Added finite upper bounds, with runtime NaN/infinity tests.
- Gemini overstated infinity acceptance for the proposed numeric(12,2)/numeric(3,1) columns: constrained numeric precision already rejects infinity. Explicit bounded checks still make intended limits clear and reject NaN. PostgreSQL documentation was checked rather than trusting the claim.
- Its sponsor activation error and active-edit test shared one transaction without a savepoint. After the expected first error, the later statement would encounter an aborted transaction instead of independently testing RLS. Live tests use independent PostgREST requests and assert actual results.
- Rejected optional SECURITY DEFINER signup provisioning; fictional profiles are created by the trusted local seed, keeping user role assignment closed.
- HTTPS scheme case alone is not a security vulnerability. The implementation deliberately accepts a limited lowercase HTTPS subset and does not claim comprehensive URL reputation or validity.

## Completed verification

Codespaces passed 23 Lab 2/Lab 3 regression tests, four Lab 5 validation tests,
22 live RLS/API checks, lint, production build, clean local migration rebuild,
and the secret-pattern scan. Service-role bypass was distinguished from
ordinary-user RLS enforcement.

Ethan confirmed the approved listing, empty state and restoration, loading
state, and unavailable message after a 10-second timeout. Restarting the
local REST container and clicking Try again restored the listing.

The initial live test failed with email_provider_disabled. Enabling the
email provider while retaining the global signup restriction corrected it.
The complete command runner subsequently passed.

Next.js and eslint-config-next were updated to 16.5.0, and source-map-js was
updated after the production audit identified vulnerable dependencies.
The complete runner passed again after those updates.

Latest production audit: 0 findings.
Full dependency audit: 11 findings remain; this does
not represent a clean full-tree audit. Exact severity counts and dependency
details are preserved in the audit reports.

The timeout fix was added after the complete runner passed and verified
through Ethan's browser error/retry test. Final lint/build and secret scanning
are run before committing. No hosted Supabase execution, GitHub CI result,
screen-reader audit, or peer approval is claimed.

Evidence: docs/evidence/lab5/ contains command, live-test, secret-scan,
dependency-audit and user-reported browser results.

## Contribution boundary

ChatGPT supplied the Auth configuration correction, targeted dependency update commands, request timeout fix, and verification documentation. Ethan applied the changes and performed actual Codespaces/browser checks. Earlier lab routes and the Lab 3 fixture remain unchanged. Peer review is pending.

Commit reference: Complete Lab 5 database, RLS and server routes.
