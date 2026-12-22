---
name: maintenance-triage
description: Triage bugs and incidents, plan dependency and platform upgrades, and handle security updates for live software. Use for support tickets, outages, upgrades and technical debt.
---

# Maintenance and support

## Triage

| Level | Meaning | First action |
|---|---|---|
| S1 | Down, data loss, active breach, wrong money | Tell the user at once. Stabilise: rollback, switch off the feature, or read-only mode. |
| S2 | Core flow broken, no workaround | Next task |
| S3 | Broken with a workaround | Plan it |
| S4 | Cosmetic or a question | Backlog |

Each ticket needs: expected result, actual result, steps, environment, version, since when, how many users.

## Fix

Reproduce, find the cause with evidence, write a failing test, make the smallest fix, check the same pattern elsewhere, and state how to confirm it in production.

During an incident: restore service first, explain later. Keep a timeline. Keep the logs. Afterwards write a blameless review with cause, impact, detection gap and actions with owners.

## Upgrades

1. List outdated and end-of-life items with the stack-radar script: `--package ./package.json` and `--eol <name>`.
2. Order: known exploited vulnerability, end of life, security patch, minor, major.
3. Check whether the vulnerable code can be reached. State it either way.
4. One major per change. Read the migration guide, use the official codemod, run all tests, keep the lockfile change separate.
5. Let Renovate or Dependabot propose routine updates in groups with a minimum release age.

## Debt

Record: item, cost it causes now, cost to fix, risk of waiting. Fix what is touched often. Leave ugly code that is stable and rarely changed.
