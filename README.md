# Software agent team

One orchestrator leads 17 specialist agents that build websites, software, ERP and CRM systems. The agents run in Claude Code from this folder.

## Start

Run the whole team from a terminal in this folder:

```powershell
claude --agent orchestrator
```

In an existing Claude Code session, name the agent in your message: "Use the orchestrator agent to build a booking website". You can also call one specialist: "Use the database-architect agent to choose a database for this project".

The team works in the project that contains the `.claude` folder. To use it in another project, copy `.claude` and this file into that project.

## Watch the team

The `office` folder has Relay House, a live view of the agents at work. Start it with `node office/server.mjs` and open http://localhost:4317. See `office/README.md`.

## Agents

| No. | Agent | Job |
|---|---|---|
| 1 | requirements-analyst | Requirements, user stories, scope |
| 2 | project-manager | Tasks, milestones, risks |
| 3 | solution-architect | Technology stack and structure |
| 4 | ux-researcher | User flows and wireframes |
| 5 | ui-designer | Visual direction, tokens, components |
| 6 | content-writer | Page copy and interface text |
| 7 | frontend-developer | User interface code |
| 8 | backend-developer | APIs, logic, integrations |
| 9 | database-architect | Database choice, schema, migrations, tuning |
| 10 | erp-specialist | Finance, stock, purchasing, HR rules and modules |
| 11 | crm-specialist | Leads, pipeline, support, consent |
| 12 | test-engineer | Tests at every level |
| 13 | code-reviewer | Bugs and security, read-only |
| 14 | performance-seo | Speed and search, read-only |
| 15 | devops-engineer | Pipelines, hosting, monitoring |
| 16 | docs-writer | Guides and references |
| 17 | maintenance-engineer | Bug triage, fixes, upgrades |
| Lead | orchestrator | Splits work, delegates, checks, asks you |

## The orchestrator checks every handover

1. An agent writes a plan. The orchestrator checks it against the requirements and the real files.
2. If the plan fits the project, the agent does the work. If not, the agent writes a new plan.
3. The orchestrator checks the finished work. If it fits, the next agent starts. If not, it goes back to the same agent for a new version.
4. After two rejections at the same check, or when work changes scope, cost or data, you decide.

Example: planning, check, design, check, frontend. A design that does not fit goes back to the designer, not on to frontend.

Requirements, architecture, project plan and UX documents have one check, because they are plans already. The rules are in `.claude/skills/plan-review/SKILL.md`. The checks add steps to each task, so they use more tokens.

If you call one specialist directly, it returns a plan first. Check it, then tell the specialist to carry out the approved plan.

## Approvals

The orchestrator stops for your approval on scope, stack and database, visual direction, and release. No agent may deploy, push, delete data or spend money without your approval. These limits are written instructions, so keep Claude Code's permission prompts on.

## Using fewer tokens

- Start the team without connected services: `claude --agent orchestrator --strict-mcp-config`. Services such as Figma or Neon add text to every agent, even when nobody uses them.
- Ask for one clear result at a time, and name the files if you know them.
- For a small fix, call one specialist directly instead of the whole team.
- Start a new session for a new project. A long conversation is sent again with every step.
- Keep the `tools:` line in each agent file. An agent without it loads every connected tool.

## Staying current

The `stack-radar` skill looks up live versions before an agent picks a library. Its market snapshot is dated 2026-12-21. To check by hand:

```powershell
node .claude/skills/stack-radar/scripts/check-versions.mjs next react tailwindcss
```

## Skills from Skills Directory

These 26 skills were selected through [skillsdirectory.com](https://www.skillsdirectory.com) and copied from the original authors' GitHub repositories at a fixed commit on 2026-12-21. "Listed copy" means that the directory page points to a third-party copy. In those cases the original author's version was used. The grade is the directory's own scan result.

| Skill | Source | Commit | Grade | Local change |
|---|---|---|---|---|
| `api-and-interface-design` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/api-and-interface-design) | `6d9652ef3c1d` | A | none |
| `ci-cd-and-automation` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/ci-cd-and-automation) | `6d9652ef3c1d` | A | none |
| `code-review-and-quality` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/code-review-and-quality) | `6d9652ef3c1d` | A | none |
| `debugging-and-error-recovery` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/debugging-and-error-recovery) | `6d9652ef3c1d` | A | none |
| `documentation-and-adrs` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/documentation-and-adrs) | `6d9652ef3c1d` | A | none |
| `observability-and-instrumentation` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/observability-and-instrumentation) | `6d9652ef3c1d` | A | none |
| `test-driven-development` | [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills/tree/6d9652ef3c1d/skills/test-driven-development) | `6d9652ef3c1d` | A | none |
| `accessibility` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115/skills/accessibility) | `afa8da942115` | A | none |
| `core-web-vitals` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115/skills/core-web-vitals) | `afa8da942115` | A (listed copy) | none |
| `performance` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115/skills/performance) | `afa8da942115` | A | none |
| `seo` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115/skills/seo) | `afa8da942115` | A | none |
| `web-quality-audit` | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115/skills/web-quality-audit) | `afa8da942115` | A | one dead link now points to `sentry-security-review` |
| `frontend-design` | [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46/skills/frontend-design) | `c82f95bc9d46` | A | none |
| `webapp-testing` | [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46/skills/webapp-testing) | `c82f95bc9d46` | A | none |
| `vercel-composition-patterns` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9e/skills/composition-patterns) | `18e8440f8e9e` | A (listed copy) | none |
| `vercel-react-best-practices` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9e/skills/react-best-practices) | `18e8440f8e9e` | A (listed copy) | none |
| `web-design-guidelines` | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9e/skills/web-design-guidelines) | `18e8440f8e9e` | A | none |
| `supabase-postgres-best-practices` | [supabase/agent-skills](https://github.com/supabase/agent-skills/tree/c9be0e931b79/skills/supabase-postgres-best-practices) | `c9be0e931b79` | A | none |
| `mysql` | [planetscale/database-skills](https://github.com/planetscale/database-skills/tree/f6ed002d0308/skills/mysql) | `f6ed002d0308` | A | remote links made local, vendor hosting promotion removed |
| `mongodb-schema-design` | [mongodb/agent-skills](https://github.com/mongodb/agent-skills/tree/8ac2ad547e92/skills/mongodb-schema-design) | `8ac2ad547e92` | A | none |
| `stripe-best-practices` | [stripe/ai](https://github.com/stripe/ai/tree/8d9644674014/skills/stripe-best-practices) | `8d9644674014` | A | none |
| `playwright-cli` | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli/tree/e21cc1fbaaff/skills/playwright-cli) | `e21cc1fbaaff` | A | removed allowed-tools |
| `k6` | [grafana/skills](https://github.com/grafana/skills/tree/8fb72a527961/skills/grafana-k6/k6) | `8fb72a527961` | A | none |
| `sentry-security-review` | [getsentry/skills](https://github.com/getsentry/skills/tree/c6bfe453920f/skills/security-review) | `c6bfe453920f` | A | removed allowed-tools; renamed |
| `gha-security-review` | [getsentry/skills](https://github.com/getsentry/skills/tree/c6bfe453920f/skills/gha-security-review) | `c6bfe453920f` | A | removed allowed-tools |
| `terraform-style-guide` | [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills/tree/5e30fa5c867b/plugins/terraform/skills/terraform-style-guide) | `5e30fa5c867b` | A | none |

## Skills from ECC

These 21 skills come from [affaan-m/ECC](https://github.com/affaan-m/ECC) at commit `2cf567c` (MIT, three marked Apache-2.0), copied on 2026-12-22. They fill gaps in the team: live database changes, error handling, containers, shared API contracts, existing codebases, other languages, popular frameworks, and ERP inventory, manufacturing and returns. None is preloaded. An agent reads one only when the condition in its file applies, so an unused skill adds no tokens. ECC's hooks, installer and its other 308 skills were not copied.

| Skill | Used by | Local change |
|---|---|---|
| `database-migrations` | backend-developer, database-architect, devops-engineer | none |
| `error-handling` | backend-developer, frontend-developer | none |
| `contract-first` | backend-developer, frontend-developer, solution-architect | none |
| `docker-patterns` | devops-engineer | removed the section that tests the ECC installer |
| `codebase-onboarding` | maintenance-engineer, solution-architect | none |
| `change-impact` | maintenance-engineer, code-reviewer | related skills point to ours |
| `i18n-sync` | frontend-developer, content-writer | removed hook section; related links point to ours |
| `make-interfaces-feel-better` | ui-designer, frontend-developer | none |
| `laravel-patterns` | backend-developer | none |
| `laravel-security` | backend-developer, code-reviewer | none |
| `django-patterns` | backend-developer | none |
| `fastapi-patterns` | backend-developer | none |
| `nestjs-patterns` | backend-developer | none |
| `prisma-patterns` | backend-developer, database-architect | none |
| `redis-patterns` | backend-developer, database-architect | none |
| `vue-patterns` | frontend-developer | none |
| `nuxt4-patterns` | frontend-developer | none |
| `react-testing` | test-engineer | links point to our skills |
| `inventory-demand-planning` | erp-specialist | none (Apache-2.0) |
| `production-scheduling` | erp-specialist | none (Apache-2.0) |
| `returns-reverse-logistics` | erp-specialist | none (Apache-2.0) |

Each skill keeps its author's licence. Read a skill again before you update it: skills are instructions that agents follow with your permissions.
