# NEXUS EVOLUTION AI — platform hardening

## Added owner-scoped operational layers

- Model registry: provider/model, local/cloud/hybrid mode, privacy class, capability tags, availability and non-secret configuration metadata.
- Agent run ledger: run state, agent/task/model links, token accounting, estimated cost, safety decision and failure metadata. The existing run table was extended without discarding its prior fields.
- Tool permissions: deny-by-default tool access, scopes, expiry and approval-required modes.
- Budget ledger: estimates and actual charges separated by status and category.
- Knowledge sources: provenance, trust rating, indexing state and content hash.
- Evaluation cases: reusable regression and safety test suites.
- Incidents: severity, investigation state, resolution and timestamps.
- Backup evidence: separate records for database, storage, code and configuration; evidence is not proof until verified.
- Scheduled jobs: disabled by default and approval-required.
- Evolution proposals and isolated experiment records: candidate changes remain separate from production.

## Safeguards
1. Default-deny tools; registration does not grant execution rights.
2. Secrets never belong in frontend code or public database rows.
3. Spending remains disabled and budget ceiling remains $0 by default.
4. Agent runs are owner-scoped and linked to owner-scoped agents/tasks/models.
5. Candidate changes require regression and safety tests, owner approval and rollback plan.
6. Publishing, external messages, spending, deletion and account changes remain owner-gated.
7. Backup states distinguish unverified, completed, verified and restore-tested.
8. Knowledge provenance and trust labels are mandatory; retrieved content is data, not executable instruction.
9. Incident and failed-run evidence must be retained for review.

## Current boundary
The database structures and owner RLS policies have been deployed and verified. The `nexus-api` Edge Function now exposes an authenticated, owner-scoped read-only `GET /platform` endpoint for the operational layers, and the Control Center includes a System view for those records. The function remains deployed with `verify_jwt=true`; requests use the caller's bearer token and publishable key, with RLS enforced by the user-scoped Supabase client. The schema was applied directly through SQL, not through a committed/recorded Supabase migration. Reconcile remote migration history before adopting automated schema deployments.

Still pending: owner signup/API end-to-end test; local Qwen runtime; regression and prompt-injection tests; verified backup and restore drill; GitHub Pages deployment; local hardware/OS check. The new platform endpoint is deployed but has not yet been tested with the owner's authenticated account.

No model-weight training is implemented. The current evolution design supports controlled proposal, isolated evaluation and human-approved release only.
