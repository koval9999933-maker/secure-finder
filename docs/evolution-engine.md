# NEXUS EVOLUTION ENGINE

## Purpose
The Evolution Engine records proposed improvements and evaluates candidate changes without allowing an agent to rewrite or deploy the production system autonomously.

## Data model
- `nexus_evolution_proposals`: owner-scoped improvement proposals, rationale, structured change description, risk, review state, and validation result.
- `nexus_evolution_experiments`: owner-scoped isolated test runs linked to a proposal, including baseline/candidate versions, test configuration, results, and run state.

## Proposal lifecycle
`pending_review → approved_for_test → testing → validated`
Alternative terminal outcomes: `rejected` or `failed`.

A proposal may be marked `applied` only after the owner explicitly approves the production change and a separate deployment process verifies it. The database status alone never deploys code.

## Experiment lifecycle
`queued → running → passed|failed|cancelled`

Each experiment must record:
- baseline version and candidate version;
- test configuration and evaluation criteria;
- observed results and failure details;
- completion time and final status.

## Required safeguards
1. No self-modification of the production core.
2. No autonomous production deployment.
3. No spending, paid model calls, publishing, customer messaging, or account changes without explicit owner approval.
4. Candidate changes are tested separately from production.
5. Failed or inconclusive tests do not replace the baseline.
6. All records are protected by RLS and scoped to `auth.uid() = owner_id`.
7. Anonymous access is revoked; only authenticated owners can manage their records.

## Current implementation boundary
The database foundation and owner-scoped policies are deployed. The runtime does not yet create or execute experiments, and no model is connected. The next implementation step is to add authenticated API routes and a Control Center view, then test with the owner's account. This is not model-weight training; it is controlled evaluation of proposed system, prompt, and tool changes.
