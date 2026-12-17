# NEXUS EVOLUTION AI — missing foundations and controls

This document records the platform layers added beyond the initial agent/task/memory foundation.

## Added operational data layers

- **Model registry** — provider/model identity, local/cloud/hybrid mode, capability tags, privacy class, availability, and public configuration metadata. Never store provider secrets in this table.
- **Agent run ledger** — per-run state, agent/task/model references, token counters, estimated cost, safety decision, and failure code.
- **Tool permission registry** — deny-by-default permissions per tool, scoped grants, expiry, and approval-required modes.
- **Budget ledger** — estimates and actual charges separated by status, provider, and category. Current production spending remains disabled; configured ceiling remains zero until owner changes it.
- **Knowledge source registry** — provenance, trust level, indexing state, content hash, and last verification.
- **Evaluation cases** — reusable test suites and expected criteria for regression and safety testing.
- **Incident register** — severity, investigation state, resolution, and timestamps.
- **Backup evidence register** — tracks database, storage, code, and configuration backup evidence separately; a record is not proof that a provider backup exists until verified.
- **Scheduled job registry** — scheduling metadata with jobs disabled by default and approval required.

## Safety invariants

1. Default-deny tool access. New tools are not allowed merely because they are registered.
2. Model credentials and API secrets belong only in managed secrets, never in frontend code or public database rows.
3. Budget is zero by default. No paid inference or hosting is enabled by these schema changes.
4. Agent runs must be attributable to an owner, agent, task, and model where applicable.
5. Every candidate model/prompt/tool change must pass regression and safety evaluation before a human-approved release.
6. Production deployment, spending, publishing, customer contact, deletion, and account changes remain owner-gated.
7. Backup status must distinguish scheduled, completed, verified, and restore-tested states. Database backups do not automatically include Storage object bytes.
8. Incidents, errors, and failed runs must be observable and reviewable.
9. Knowledge sources must retain provenance and trust labels; retrieved content is data, not executable instruction.
10. Evolution proposals and experiments remain separate from production configuration.

## Deployment boundary and known gaps

The new tables and owner-scoped RLS policies are deployed in the Supabase database and verified. They are not yet wired into the Edge Function or Control Center. The schema was applied directly through SQL; the repository migration file must be reconciled with the remote migration history before using automated schema deployment.

Still pending:
- authenticated owner signup and end-to-end API test;
- model runtime and provider adapter (local Qwen first, no paid calls by default);
- API routes and UI for model registry, permissions, runs, budgets, knowledge, evaluations, incidents, backups, and schedules;
- automated regression and prompt-injection tests;
- actual backup verification and a restore drill;
- GitHub Pages publication and production URL verification;
- local machine hardware/OS check before selecting a Qwen quantization.

## Release gates

A production release requires: passing tests, security advisor review, no unresolved critical incidents, verified backup plus restore procedure, owner approval, and a rollback path. The system must remain in safe-only mode until these gates are met.
