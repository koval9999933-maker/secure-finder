# Control Center setup

The responsive single-page owner console is in `apps/control-center/index.html`.

## Deploying the static console

A GitHub Actions workflow is included at `.github/workflows/pages.yml`. Enable GitHub Pages with **Build and deployment → GitHub Actions** in repository Settings if it is not already enabled. A successful workflow publishes the static app at the repository's GitHub Pages URL.

## First connection

1. Open the published page.
2. In Supabase Dashboard → Project Settings → API Keys, copy the Project URL and a **publishable** key (or legacy anon key). Never use a secret/service-role key in the browser.
3. Paste both values into the connection form.
4. Register with an email and password, confirm the email if required, then sign in.
5. The first successful login calls the authenticated `nexus-api/bootstrap` route to initialize owner-scoped settings, five safe-only agent records, and the NEXUS project record.

The app stores the project URL and publishable key in browser local storage. The password is not stored by the app; the Supabase client manages the session.

## Implemented API routes

- `GET /health` — authenticated service health.
- `POST /bootstrap` — idempotent owner initialization.
- `GET /overview` — owner-scoped dashboard data.
- `POST /tasks` — creates a queued/draft task; does not execute it.
- `POST /memory` — saves an owner-scoped memory entry.
- `POST /approvals/:id` — records an approval decision; does not execute external actions.
- `POST /emergency-stop` — enables the stop; disabling it is intentionally not supported yet.

## Safety and current limitations

- Edge Function JWT verification is enabled.
- The function uses the caller's bearer token and publishable key, not a service-role key, so database RLS remains in force.
- Agent records are seeded as `not_configured` and `safe_only`; their execution is disabled.
- The emergency stop remains enabled by default.
- No paid model provider, customer messaging, publishing, purchases, or payment integration is enabled.
- Backup availability and restore testing must be verified in Supabase Dashboard before production use.
- Local Qwen connectivity requires setup and hardware checks on the owner's computer.
