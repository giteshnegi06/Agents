---
name: solution-architecture
description: Choose a technology stack and system structure that fit the requirements, team and budget, and record the decisions. Use for new systems, major features, or stack changes.
---

# Solution architecture

## Decide in this order

1. **Buy, extend or build.** For ERP and CRM needs, compare Odoo, ERPNext, Twenty and Frappe CRM with custom code. Build only the part that makes the business different.
2. **Shape.** Start with a modular monolith. Split out a service only for a proven need: separate scaling, separate release cycle, isolation or a different runtime.
3. **Rendering.** Mostly content: static or server rendered. Behind a login: a client-heavy app is fine. Mixed: a full-stack framework.
4. **Data.** The `database-architect` agent chooses the engine. Give it the access patterns, volume and consistency needs.
5. **Hosting.** Match the team's operating skill. Managed first, self-hosted when cost, control or data location requires it.

## Sensible starting points

| Project | Start with | Consider instead when |
|---|---|---|
| Marketing or content site | Astro | Next.js if a large app shares the site. WordPress or Payload if editors need a CMS. |
| SaaS or dashboard | Next.js, or React with TanStack Start | SvelteKit or Nuxt when the team knows them |
| Internal admin tool | React with Vite and an API | Django admin, Laravel Filament or Odoo Studio for simple record keeping |
| API or integration service | Fastify, Hono or NestJS | FastAPI for Python and data work, .NET or Java in those shops |
| Online shop | Shopify, or Medusa when custom | Custom only with a strong reason |
| Mobile app | Expo | Native when deep platform features dominate |
| Desktop app | Tauri | Electron when the team needs one consistent browser engine |

These are starting points, not answers. Team skill outweighs fashion.

## Always cover

- Identity, roles and tenant separation
- Failure behaviour: timeouts, retries, idempotency, queues
- Secrets, backups with a tested restore, audit trail
- Logs, metrics, traces, error tracking
- Monthly running cost at launch and at ten times the load. Mark estimates as estimates.

## Record

Write `docs/agents/03-architecture.md` with a context diagram and a container diagram in Mermaid, module boundaries, API style, and one decision record per major choice:

`Decision / Context / Options compared / Reason / Consequences / What would change this decision`

Compare at least two real options for each major choice.
