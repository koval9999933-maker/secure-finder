# NEXUS EVOLUTION AI — Implementation Roadmap

## Stage 0 — Foundation
- [x] Project name and operating principles documented.
- [x] Agent roles and module boundaries documented.
- [x] Approval and security baseline documented.
- [ ] Verify Supabase project is healthy.
- [ ] Inspect existing database schema before any migration.

## Stage 1 — Reliable core
- [ ] Create reviewed database migrations.
- [ ] Implement task and agent state model.
- [ ] Implement audit events and owner approval records.
- [ ] Add budget accounting and hard-stop behavior.
- [ ] Add health checks and backup procedure.

## Stage 2 — Model connectivity
- [ ] Select local model runtime after inspecting the owner's computer.
- [ ] Add a model adapter interface.
- [ ] Connect one local model and verify inference.
- [ ] Add optional cloud routing only after cost and privacy review.

## Stage 3 — Controlled agents
- [ ] Implement COMMANDER, RESEARCHER, DEVELOPER, BUSINESS, and AUDITOR.
- [ ] Add task queue, scoped tools, and retry limits.
- [ ] Add human approval gates for external actions.

## Stage 4 — Evolution laboratory
- [ ] Capture baseline metrics.
- [ ] Run prompt/tool/configuration experiments in isolation.
- [ ] Compare candidate and baseline results.
- [ ] Require owner approval before promotion.

## Stage 5 — Business workflows
- [ ] Research viable offers and customer segments.
- [ ] Build a draft-only pipeline for proposals and outreach.
- [ ] Validate demand manually before any paid acquisition.
- [ ] Track actual costs and revenue; never claim earnings without evidence.

## Budget policy

The target ceiling is US$30 per week. This is a maximum, not a target. Begin with free/local options. Do not activate paid infrastructure or model usage without the owner's explicit approval of the specific cost.
