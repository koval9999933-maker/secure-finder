# NEXUS EVOLUTION AI — Architecture

## Runtime boundaries

The platform is divided into a control plane and an execution plane.

### Control plane

- Control Center: displays system state, approvals, budgets, and audit history.
- Policy Gate: checks every proposed action against owner-configured permissions.
- Cost Manager: tracks estimated and actual usage; rejects work that exceeds the configured ceiling.
- Audit Log: append-only record of requests, decisions, tool calls, outcomes, and approvals.

### Execution plane

- Model Router: routes requests only to configured model endpoints.
- Agent Manager: assigns scoped tasks to agents.
- Knowledge Engine: stores source-backed research and confidence metadata.
- Long-Term Memory: stores explicitly permitted project context and task outcomes.
- Evolution Engine: runs candidate changes in isolated workspaces.
- Business Engine: prepares research, product drafts, and outreach drafts; external actions require approval.

## Agent permissions

| Agent | Default permissions | Explicitly prohibited by default |
|---|---|---|
| COMMANDER | plan and delegate | spend, publish, change policy |
| RESEARCHER | read approved sources | access secrets, contact people |
| DEVELOPER | edit isolated branch, run tests | deploy to production, modify secrets |
| BUSINESS | research and draft | send messages, accept orders, charge |
| AUDITOR | inspect diffs, tests, logs | modify production state |

## Request lifecycle

1. Receive a task and classify its risk.
2. Resolve the minimum required agent and tools.
3. Check policy, permissions, and budget.
4. Execute in a sandbox or read-only mode where possible.
5. Validate outputs and record provenance.
6. Request owner approval for gated actions.
7. Apply approved changes and record the result.

## Persistence domains

- users and owner settings
- agents and permission profiles
- tasks and task events
- memory entries and knowledge sources
- experiment runs and candidate versions
- approval requests and decisions
- cost events and budget periods
- audit events

Database schema and migrations are intentionally pending until the Supabase project reports healthy status and its existing schema is inspected.
