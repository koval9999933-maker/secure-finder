-- NEXUS tables contain owner-specific operational data.
-- Anonymous clients must not have direct table or sequence privileges.
REVOKE ALL PRIVILEGES ON TABLE
  public.nexus_profiles,
  public.nexus_settings,
  public.nexus_projects,
  public.nexus_agents,
  public.nexus_tasks,
  public.nexus_approvals,
  public.nexus_agent_runs,
  public.nexus_memory,
  public.nexus_integrations,
  public.nexus_schedules,
  public.nexus_audit_events
FROM anon;

REVOKE ALL PRIVILEGES ON SEQUENCE public.nexus_audit_events_id_seq FROM anon;
