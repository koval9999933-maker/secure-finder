# NEXUS EVOLUTION AI

A modular, owner-controlled AI-agent platform for research, software delivery, knowledge management, and carefully gated business workflows.

> **Honest status:** the project foundation is documented in this repository and an initial Supabase schema is present and structurally inspected. The authenticated Supabase Edge API and responsive owner console source are implemented. The console is not yet published because GitHub Pages must first be enabled in repository settings. Local model connection, agent execution, and revenue workflows are not yet operational.

## Principles

- Owner approval for spending, publishing, external outreach, deployments, and destructive actions.
- Least-privilege access, auditability, backups, and secret isolation.
- Measured evolution: propose, test in isolation, compare with a baseline, then request approval.
- Model independence: local and cloud models can be added behind a common interface.
- Cost ceiling: target maximum **US$30/week**, not a spending target. Paid usage remains disabled until explicitly approved.

## Planned modules

1. AI Brain — common reasoning interface.
2. Model Router — selects configured models under cost and capability constraints.
3. Agent Manager — coordinates specialized agents.
4. Long-Term Memory — stores approved context and outcomes.
5. Knowledge Engine — organizes research with source provenance.
6. Evolution Engine — evaluates changes in a sandbox.
7. Business Engine — researches opportunities and drafts offers for approval.
8. Security Shield — access control, audit, secrets, and backups.
9. Control Center — owner-facing controls and status.
10. Cost Manager — usage tracking and budget enforcement.

## Initial agents

- COMMANDER — planning and coordination.
- RESEARCHER — evidence gathering and evaluation.
- DEVELOPER — implementation in isolated branches.
- BUSINESS — opportunity research and draft commercial materials.
- AUDITOR — quality, security, and policy checks.

## Evolution cycle

Observe → identify measurable issue → propose change → isolated test → compare to baseline → owner approval → promote and record.

The system must never silently rewrite its core, raise its own budget, spend money, publish, contact customers, or perform destructive actions.

## Current infrastructure

- Supabase/PostgreSQL project is active; initial schema audit is recorded in [docs/database-audit.md](docs/database-audit.md).
- Local model runtime is not yet selected or connected.
- Responsive web Control Center is not yet implemented.
- GitHub is used for version control.

## Roadmap

See [architecture](docs/architecture.md), [security](docs/security.md), and [roadmap](docs/roadmap.md).
