# NEXUS Database — Initial Audit

Audit performed after the Supabase project reached `ACTIVE_HEALTHY`.

## Observed state

- Supabase project: `nexus-ai`
- Region: `eu-central-1` (Frankfurt)
- PostgreSQL major version: 17
- Public schema contains 11 NEXUS tables:
  - `nexus_profiles`
  - `nexus_settings`
  - `nexus_projects`
  - `nexus_agents`
  - `nexus_tasks`
  - `nexus_approvals`
  - `nexus_agent_runs`
  - `nexus_memory`
  - `nexus_integrations`
  - `nexus_schedules`
  - `nexus_audit_events`
- All 11 tables have Row Level Security enabled.
- Owner-scoped policies were observed for the tables. Audit events have separate owner-read and owner-append policies; no update/delete policy was observed for that table.
- Primary-key and workload indexes are present, including owner/status/time indexes for tasks, approvals, runs, memory, schedules, and audit events.
- All tables reported zero rows at the time of inspection.
- No public-schema triggers were returned by the trigger inspection.

## Security hardening applied

- Initial privilege inspection found broad table privileges granted to the `anon` role, despite owner policies being scoped to `authenticated`.
- Applied migration `revoke_anon_access_from_nexus_data`: revoked all table privileges on the 11 NEXUS tables and all privileges on `nexus_audit_events_id_seq` from `anon`.
- Verified afterward that `anon` has no SELECT or INSERT privilege on any NEXUS table, while `authenticated` retains SELECT and INSERT privileges subject to owner-scoped RLS policies.

## Safety notes

- No migrations or data writes were performed during this audit.
- No owner account was seeded; do not invent an auth user ID.
- `nexus_settings.emergency_stop` defaults to true.
- `nexus_settings.monthly_budget_limit` defaults to 0.
- Spending, external messages, publishing, account changes, and deletions require approval by default.

## Follow-up checks before production

1. Inspect the complete SQL definitions of policies and constraints.
2. Verify whether timestamp maintenance is handled by application code or database functions; no public triggers were observed.
3. Confirm backups and restore procedure.
4. Verify auth signup/profile initialization and test RLS with two separate test users.
5. Review integration secret handling; only a secret reference should be stored, never raw credentials.
6. Keep emergency stop enabled until the local model and approval pipeline are tested.

This is an initial structural audit, not a full penetration test or production-readiness certification.
