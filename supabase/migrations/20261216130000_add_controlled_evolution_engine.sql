-- NEXUS controlled evolution engine
-- Applied to Supabase project nexus-ai; retained here for source control.
create table if not exists public.nexus_evolution_proposals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 180),
  rationale text not null default '',
  proposed_change jsonb not null default '{}'::jsonb,
  risk_level text not null default 'low' check (risk_level in ('low','medium','high','critical')),
  status text not null default 'pending_review' check (status in ('pending_review','approved_for_test','rejected','testing','validated','failed','applied')),
  validation_result jsonb not null default '{}'::jsonb,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nexus_evolution_proposals_id_owner_key unique (id, owner_id)
);

create table if not exists public.nexus_evolution_experiments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  proposal_id uuid not null,
  baseline_version text not null,
  candidate_version text not null,
  test_config jsonb not null default '{}'::jsonb,
  results jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued','running','passed','failed','cancelled')),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint evolution_experiment_owner_proposal_fk
    foreign key (proposal_id, owner_id)
    references public.nexus_evolution_proposals(id, owner_id)
    on delete cascade
);

create index if not exists nexus_evolution_proposals_owner_status_idx
  on public.nexus_evolution_proposals(owner_id, status, created_at desc);
create index if not exists nexus_evolution_experiments_owner_status_idx
  on public.nexus_evolution_experiments(owner_id, status, created_at desc);

alter table public.nexus_evolution_proposals enable row level security;
alter table public.nexus_evolution_experiments enable row level security;

create policy "Owners manage their evolution proposals"
on public.nexus_evolution_proposals
for all to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners manage their evolution experiments"
on public.nexus_evolution_experiments
for all to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

revoke all on public.nexus_evolution_proposals from anon;
revoke all on public.nexus_evolution_experiments from anon;
grant select, insert, update, delete on public.nexus_evolution_proposals to authenticated;
grant select, insert, update, delete on public.nexus_evolution_experiments to authenticated;
