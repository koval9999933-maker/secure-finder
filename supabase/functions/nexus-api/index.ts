import { createClient } from "npm:@supabase/supabase-js@2.90.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function reply(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}

const agentBlueprints = [
  { slug: "commander", name: "COMMANDER", specialty: "Планирование и координация", capabilities: ["plan", "delegate", "status_review"] },
  { slug: "researcher", name: "RESEARCHER", specialty: "Исследования и проверка источников", capabilities: ["research", "source_check", "summarize"] },
  { slug: "developer", name: "DEVELOPER", specialty: "Разработка и тестирование в изоляции", capabilities: ["code_draft", "test_plan", "review_diff"] },
  { slug: "business", name: "BUSINESS", specialty: "Поиск возможностей и подготовка предложений", capabilities: ["market_research", "offer_draft", "lead_research"] },
  { slug: "auditor", name: "AUDITOR", specialty: "Контроль качества, рисков и безопасности", capabilities: ["risk_review", "quality_check", "audit"] },
];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET" && req.method !== "POST") return reply(405, { error: "method_not_allowed" });

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return reply(401, { error: "missing_bearer_token" });

  const url = Deno.env.get("SUPABASE_URL");
  const publishableRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  const anonFallback = Deno.env.get("SUPABASE_ANON_KEY");
  let apiKey = anonFallback ?? "";
  if (publishableRaw) {
    try {
      const parsed = JSON.parse(publishableRaw);
      apiKey = parsed.default ?? Object.values(parsed)[0] ?? apiKey;
    } catch {
      return reply(500, { error: "invalid_publishable_keys_configuration" });
    }
  }
  if (!url || !apiKey) return reply(500, { error: "supabase_public_configuration_missing" });

  const db = createClient(url, apiKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: authData, error: authError } = await db.auth.getUser(token);
  if (authError || !authData.user) return reply(401, { error: "invalid_or_expired_session" });
  const ownerId = authData.user.id;

  async function audit(eventType: string, targetType: string | null, targetId: string | null, details: Record<string, unknown> = {}) {
    const { error } = await db.from("nexus_audit_events").insert({
      owner_id: ownerId, actor_type: "owner", actor_id: ownerId,
      event_type: eventType, target_type: targetType, target_id: targetId,
      outcome: "recorded", details,
    });
    if (error) console.error("audit_insert_failed", error.message);
  }

  try {
    const path = urlPath(req.url);

    if (req.method === "GET" && path === "/health") {
      return reply(200, { ok: true, service: "nexus-api", authenticated: true, owner_id: ownerId });
    }

    if (req.method === "POST" && path === "/bootstrap") {
      const { error: profileError } = await db.from("nexus_profiles").upsert(
        { user_id: ownerId, display_name: "NEXUS Owner" }, { onConflict: "user_id" },
      );
      if (profileError) throw profileError;

      const { error: settingsError } = await db.from("nexus_settings").upsert(
        {
          user_id: ownerId, autonomy_mode: "approval_first", emergency_stop: true,
          monthly_budget_limit: 0, budget_currency: "USD",
          require_approval_for_external_messages: true,
          require_approval_for_publishing: true,
          require_approval_for_spending: true,
          require_approval_for_account_changes: true,
          require_approval_for_deletions: true,
        }, { onConflict: "user_id", ignoreDuplicates: true },
      );
      if (settingsError) throw settingsError;

      const { data: existingAgents, error: agentReadError } = await db
        .from("nexus_agents").select("slug").eq("owner_id", ownerId);
      if (agentReadError) throw agentReadError;
      const existingSlugs = new Set((existingAgents ?? []).map((a: { slug: string }) => a.slug));
      const missing = agentBlueprints.filter((a) => !existingSlugs.has(a.slug)).map((a) => ({
        owner_id: ownerId, ...a, status: "not_configured", autonomy_level: "safe_only",
        configuration: { execution_enabled: false, requires_owner_approval: true },
      }));
      if (missing.length) {
        const { error } = await db.from("nexus_agents").insert(missing);
        if (error) throw error;
      }

      const { data: projects, error: projectReadError } = await db
        .from("nexus_projects").select("id").eq("owner_id", ownerId).eq("name", "NEXUS EVOLUTION AI").limit(1);
      if (projectReadError) throw projectReadError;
      if (!projects?.length) {
        const { error } = await db.from("nexus_projects").insert({
          owner_id: ownerId, name: "NEXUS EVOLUTION AI",
          description: "Контролируемая платформа ИИ-агентов. Автономное выполнение отключено до подключения и проверки моделей.",
          status: "active",
          metadata: { stage: "foundation", model_connected: false, agents_execute: false },
        });
        if (error) throw error;
      }
      await audit("owner.bootstrap_completed", "system", "nexus", { agents_seeded: missing.length });
      return reply(200, { ok: true, agents_seeded: missing.length, emergency_stop: true, paid_usage_enabled: false });
    }

    if (req.method === "GET" && path === "/overview") {
      const [settings, agents, tasks, approvals, memory, events, projects] = await Promise.all([
        db.from("nexus_settings").select("*").eq("user_id", ownerId).maybeSingle(),
        db.from("nexus_agents").select("id,slug,name,specialty,status,autonomy_level,capabilities,updated_at").eq("owner_id", ownerId).order("created_at"),
        db.from("nexus_tasks").select("id,title,task_type,status,risk_level,requires_approval,created_at,updated_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30),
        db.from("nexus_approvals").select("id,task_id,action_type,summary,risk_level,status,created_at,expires_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30),
        db.from("nexus_memory").select("id,memory_type,title,content,source,confidence,is_pinned,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(30),
        db.from("nexus_audit_events").select("id,event_type,target_type,target_id,outcome,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(20),
        db.from("nexus_projects").select("id,name,status,description,created_at").eq("owner_id", ownerId).order("created_at"),
      ]);
      for (const item of [settings, agents, tasks, approvals, memory, events, projects]) if (item.error) throw item.error;
      return reply(200, {
        settings: settings.data, agents: agents.data ?? [], tasks: tasks.data ?? [],
        approvals: approvals.data ?? [], memory: memory.data ?? [],
        audit_events: events.data ?? [], projects: projects.data ?? [],
        runtime: { model_connected: false, execution_enabled: false, note: "Local model is not connected. Agents are configured as safe-only and do not execute tasks." },
      });
    }

    if (req.method === "GET" && path === "/platform") {
      const [models, runs, proposals, experiments, permissions, budget, sources, evalCases, incidents, backups, jobs] = await Promise.all([
        db.from("nexus_model_registry").select("id,provider,model_name,deployment_mode,status,capabilities,privacy_class,cost_per_1k_input,cost_per_1k_output,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_agent_runs").select("id,agent_id,task_id,status,provider,model,token_input,token_output,estimated_cost_usd,safety_decision,error_code,started_at,completed_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_evolution_proposals").select("id,title,rationale,risk_level,status,validation_result,reviewed_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_evolution_experiments").select("id,proposal_id,baseline_version,candidate_version,status,results,started_at,completed_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_tool_permissions").select("id,tool_name,permission_level,allowed_scopes,expires_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(100),
        db.from("nexus_budget_ledger").select("id,category,provider,amount_usd,status,reference_type,occurred_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(100),
        db.from("nexus_knowledge_sources").select("id,source_type,title,source_uri,trust_level,status,last_checked_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(100),
        db.from("nexus_eval_cases").select("id,suite_name,case_name,risk_level,enabled,created_at,updated_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(100),
        db.from("nexus_incidents").select("id,severity,category,title,status,detected_at,resolved_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_backup_records").select("id,backup_type,provider,status,size_bytes,checksum,verified_at,restore_tested_at,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
        db.from("nexus_scheduled_jobs").select("id,job_name,schedule_spec,enabled,requires_approval,last_run_at,next_run_at,status,created_at").eq("owner_id", ownerId).order("created_at", { ascending: false }).limit(50),
      ]);
      const results = [models, runs, proposals, experiments, permissions, budget, sources, evalCases, incidents, backups, jobs];
      for (const item of results) if (item.error) throw item.error;
      return reply(200, {
        models: models.data ?? [], runs: runs.data ?? [], proposals: proposals.data ?? [],
        experiments: experiments.data ?? [], permissions: permissions.data ?? [],
        budget: budget.data ?? [], knowledge_sources: sources.data ?? [],
        eval_cases: evalCases.data ?? [], incidents: incidents.data ?? [],
        backups: backups.data ?? [], scheduled_jobs: jobs.data ?? [],
        safety: { execution_enabled: false, paid_usage_enabled: false, scheduled_jobs_enabled: false, default_permission: "deny" },
      });
    }

    if (req.method === "POST" && path === "/tasks") {
      const body = await req.json();
      const title = typeof body.title === "string" ? body.title.trim().slice(0, 180) : "";
      const description = typeof body.description === "string" ? body.description.trim().slice(0, 5000) : null;
      if (!title) return reply(400, { error: "task_title_required" });
      const risk = ["low", "medium", "high", "critical"].includes(body.risk_level) ? body.risk_level : "low";
      const needsApproval = risk !== "low" || body.requires_approval === true;
      const { data, error } = await db.from("nexus_tasks").insert({
        owner_id: ownerId, title, description, task_type: "general",
        status: needsApproval ? "draft" : "queued",
        risk_level: risk, requires_approval: needsApproval,
        input_payload: { source: "control_center", execution_allowed: false },
      }).select("id,title,status,risk_level,requires_approval,created_at").single();
      if (error) throw error;
      if (needsApproval) {
        const { error: approvalError } = await db.from("nexus_approvals").insert({
          owner_id: ownerId, task_id: data.id, action_type: "task_execution",
          summary: `Запрос на выполнение: ${title}`, risk_level: risk, status: "pending",
          requested_payload: { execution_enabled: false, task_id: data.id },
        });
        if (approvalError) throw approvalError;
      }
      await audit("task.created", "task", data.id, { risk_level: risk, execution_allowed: false, approval_requested: needsApproval });
      return reply(201, { ok: true, task: data, approval_requested: needsApproval, note: "Задача сохранена. Автоматическое выполнение пока отключено." });
    }

    if (req.method === "POST" && path === "/memory") {
      const body = await req.json();
      const content = typeof body.content === "string" ? body.content.trim().slice(0, 12000) : "";
      if (!content) return reply(400, { error: "memory_content_required" });
      const type = ["note", "preference", "decision", "fact", "lesson", "project_context"].includes(body.memory_type) ? body.memory_type : "note";
      const { data, error } = await db.from("nexus_memory").insert({
        owner_id: ownerId, memory_type: type,
        title: typeof body.title === "string" ? body.title.slice(0, 180) : null,
        content, source: "control_center", confidence: 1,
      }).select("id,memory_type,title,content,created_at").single();
      if (error) throw error;
      await audit("memory.created", "memory", data.id);
      return reply(201, { ok: true, memory: data });
    }

    if (req.method === "POST" && path.startsWith("/approvals/")) {
      const id = path.split("/")[2];
      const body = await req.json();
      const decision = body.decision === "approved" ? "approved" : body.decision === "rejected" ? "rejected" : null;
      if (!id || !decision) return reply(400, { error: "approval_id_and_valid_decision_required" });
      const { data, error } = await db.from("nexus_approvals").update({
        status: decision, decision_note: typeof body.note === "string" ? body.note.slice(0, 1000) : null,
        decided_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      }).eq("id", id).eq("owner_id", ownerId).eq("status", "pending")
        .select("id,status,action_type,summary,decided_at").maybeSingle();
      if (error) throw error;
      if (!data) return reply(404, { error: "pending_approval_not_found" });
      await audit("approval.decided", "approval", id, { decision });
      return reply(200, { ok: true, approval: data, note: "Решение записано. Одобрение не запускает внешнее действие автоматически." });
    }

    if (req.method === "POST" && path === "/emergency-stop") {
      const body = await req.json();
      if (body.enabled !== true) return reply(403, { error: "emergency_stop_cannot_be_disabled_until_runtime_review" });
      const { error } = await db.from("nexus_settings").update({ emergency_stop: true, updated_at: new Date().toISOString() }).eq("user_id", ownerId);
      if (error) throw error;
      await audit("security.emergency_stop_enabled", "settings", ownerId);
      return reply(200, { ok: true, emergency_stop: true });
    }

    return reply(404, { error: "route_not_found" });
  } catch (error) {
    console.error("nexus_api_error", error instanceof Error ? error.message : "unknown");
    return reply(500, { error: "internal_error", message: "Request could not be completed. Check server logs." });
  }
});

function urlPath(raw: string): string {
  const path = new URL(raw).pathname.replace(/\/$/, "");
  const marker = "/nexus-api";
  const at = path.indexOf(marker);
  return at >= 0 ? path.slice(at + marker.length) || "/" : path || "/";
}
