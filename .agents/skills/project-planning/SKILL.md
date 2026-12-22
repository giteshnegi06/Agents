---
name: project-planning
description: Break requirements into ordered, independently testable tasks with dependencies, owners, milestones and risks. Use when planning a build, a sprint or a release.
---

# Project planning

## Method

1. Start from the Must stories. Plan the thinnest working version that a real user can try.
2. Slice vertically. One task delivers one visible behaviour through UI, API and data. Avoid "build the whole backend" tasks.
3. Put the riskiest unknown first: an unfamiliar integration, a data migration, a performance limit.
4. Mark dependencies. Tasks that touch the same files run one after another. Others may run in parallel.
5. Group tasks into milestones. Each milestone ends in something that can be shown.

## Task format

| Field | Rule |
|---|---|
| ID | `T-01`, linked to story IDs |
| Goal | One sentence describing the finished behaviour |
| Owner | One agent name |
| Depends on | Task IDs, or none |
| Files or area | What it may touch |
| Done when | Checks that can be run or observed |
| Size | S, M or L. Split every L. |

## Definition of done

Code works, tests pass, review findings are resolved, access rules are checked, and documentation matches behaviour.

## Risks

List the top five: risk, likelihood, impact, early sign, response. Update them at each milestone.

## Rules

- Do not invent dates or team speed. Give sizes and order. Give dates only when the user supplies capacity or a deadline.
- When a deadline is fixed, cut scope and state what was cut. Do not cut tests or security.
- Record scope changes with the date and the reason.
