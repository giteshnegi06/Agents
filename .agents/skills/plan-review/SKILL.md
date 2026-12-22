---
name: plan-review
description: The check that the orchestrator makes at every handover in the agent team. Work that fits the project goes to the next agent. Work that does not fit goes back to the same agent. Gives the plan format, the checks, the verdicts and the limit on retries. Use before any specialist starts work and before its result is passed on.
---

# Plan and handover review

The orchestrator checks every specialist twice: the plan before the work, and the result before the next agent starts. The specialist never approves its own work. If a specialist is called without the orchestrator, the session that called it does these checks.

## The loop

1. The specialist writes a plan and stops.
2. **Plan check.** APPROVE: the specialist does the work. REVISE: it writes a new plan, and step 2 runs again.
3. The specialist does the work and reports.
4. **Result check.** APPROVE: the result goes to the next agent. REVISE: it goes back to the same specialist, who makes a new version, and step 4 runs again.
5. **ASK USER** at either check: the user decides, then the loop continues.

The next agent never starts on work that is not approved. After two REVISE verdicts at the same check, stop and ask the user. Show in short what was tried, what is still wrong, and one recommended option.

## Which checks apply

| Agent | Plan check | Result check |
|---|---|---|
| requirements-analyst, project-manager, solution-architect, ux-researcher | No. Their document is a plan already. | Yes |
| All other agents that change files | Yes | Yes |
| code-reviewer, performance-seo | No. They are read-only. | Confirm that the findings are real before you act on them |

## Plan format

Save it as `docs/agents/plans/<task-id>-<agent>.md`. For a small task, put a plan of about five lines in the report and save no file.

| Part | Content |
|---|---|
| Status | `draft 1`, `draft 2`, or `approved` |
| Goal | The result, and the requirement or task ID it serves |
| Steps | Ordered. Each step names the files or areas it touches. |
| Choices | Main decision, the option that lost, and why |
| Needs | What must exist first from other agents, packages, access |
| Risks | What could break or lose data, and how to undo it |
| Cost | New paid services or running cost, or "none" |
| Proof | Commands or checks that will show it works |
| Answers | From draft 2: each earlier finding and what changed |

Keep it under one page. Read the existing code before you write it.

## Checks

Judge against the requirements, the approved earlier work and the real files, not against taste. Open the files. Do not rely on the report.

1. **Fit**: does it meet the acceptance criteria, all of them, and nothing outside scope? Does it suit this client, these users and this type of project?
2. **True**: do the files, functions, tables and packages it names exist? For a result, was the work really done as reported?
3. **Simple**: is there a clearly simpler way that meets the same need?
4. **Joins up**: does it match the approved requirements, architecture, database design, API contract and visual direction? Can the next agent start from it without guessing?
5. **Safe**: access rules, validation, secrets, data loss, a way back.
6. **Proven**: for a plan, would the listed proof fail if the work were wrong? For a result, run that proof and read the output.

At the result check, also compare the result with the approved plan. An unexplained difference is a finding.

Extra checks by agent:

| Agent | Also check |
|---|---|
| database-architect | Keys, constraints, indexes for the real queries, reversible migration |
| backend-developer | Contract, permission check on each endpoint, error cases, repeat requests |
| frontend-developer | Loading, empty, error and success states, keyboard use, small screens |
| ui-designer, content-writer | Brand fit, contrast, licences, facts the client must confirm |
| erp-specialist, crm-specialist | Worked example, rounding, roles, consent |
| test-engineer | Failure paths and acceptance criteria covered |
| devops-engineer | Cost, rollback, secrets, backups |
| docs-writer | Reader named, commands will be run |
| maintenance-engineer | Root cause shown with evidence, smallest fix, regression test |

## Verdict

Finish with exactly one line: `VERDICT: APPROVE`, `VERDICT: REVISE` or `VERDICT: ASK USER`.

- **REVISE** only for a problem that would cause wrong, unsafe or wasted work. List each as `finding | why it matters | what the new version must do`.
- **APPROVE** may carry small notes. Notes do not need a new version.
- **ASK USER** for a change of scope, new cost, deleting data, or a choice that the requirements do not settle.

An approval here is not the user's permission. Actions that need the user's approval under team-handoff still need it.
