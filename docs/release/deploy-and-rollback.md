# Hosted deployment and rollback runbook — pending access/execution

Ethan has no hosted Supabase access. This document does not claim an existing target is configured. The old README's Vercel URL is not evidence that the integrated main commit or database is deployed. Never copy local loopback URLs or generated local service credentials into a hosted deployment.

1. Obtain authorized host/project access from the owner, or provision an authorized new development Supabase project under the responsible account. Record the host/project identifiers without credentials. Confirm fictional-data-only scope.
2. Review/merge prerequisite and integration PRs. Fetch main, inspect actual conflicts/drift and run the required CI on exact main HEAD. Record immutable SHA/run URLs. Do not rewrite shared history or merge unreviewed work solely to publish.
3. Apply the two numbered migrations, in order, to a clean hosted DEVELOPMENT database through the controlled migration process. Do not run historical supabase/properties_rls.sql, disable RLS or execute local reset commands against hosted data. Have the owner review project defaults/exposure/grants.
4. Use a reviewed, hosted-safe fictional seed process. Existing scripts intentionally reject non-loopback URLs; do not casually remove that guard or run them with production credentials. Have the authorized project owner adapt/run an explicit reviewed development seed, including trusted fictional Auth/profile provisioning and campaign approval. This hosted seed execution remains pending.
5. Configure SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY as server-only host environment variables for the correct target environment. No service credential receives NEXT_PUBLIC prefix or appears in Git, screenshots or logs. Do not send values to chat. Set the Auth site URL/callback allowlist to the actual HTTPS host and intended auth paths; this public browse demo does not add an OAuth/login flow, so do not invent a callback test. Record actual applicable settings and mark unused OAuth callbacks not applicable with a reason.
6. Deploy the reviewed main SHA. Entry route is https://ACTUAL_HOST/midterm. Confirm the host's build deployment SHA matches main and no credentials are exposed in browser assets/responses.
7. Open a private browser window. Test actual loading, three properties, valid/invalid/no-result filters, image fallback as appropriate, disclosure, sponsor redirect, allowed impression payload/status and retry behavior. Record actual host URL, SHA, date, observations and safe screenshots. Browser transport/network conditions on the host are part of smoke testing; local tests cannot substitute.
8. Complete usability, Lab 7 scope and demo gates. Run npm run check:release. Only after evidence/review gates pass, create tag v0.5.0 on the verified main SHA and wait for the tag/main integration checks as required before publishing release notes. No tag or release is created by this package.

## Rollback

Record an actual last-known-good host deployment ID and its exact commit BEFORE release; no prior GitHub release currently exists. Revert host traffic to that verified deployment if the release has a blocker, then verify smoke tests. If no verified rollback target exists, hold publication and prepare one rather than inventing v0.4.0. Revert code through a reviewed Git revert PR, not force push/history rewriting.

Current changes do not introduce a new Lab 8 database migration; the release includes the existing Lab 5/6 migrations. Database recovery must preserve RLS and data. Do not drop tables, disable RLS or reverse applied migrations blindly. An authorized owner must review backups and any additive recovery migration. Record the actual rollback drill/result when performed.

Host access: pending. Hosted DB seed: pending. Environment verification: pending. Private-window smoke: pending. Rollback target/drill: pending.
