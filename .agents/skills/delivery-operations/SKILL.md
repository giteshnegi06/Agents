---
name: delivery-operations
description: Set up CI/CD, environments, hosting, containers, secrets, monitoring, backups and rollback. Use for pipelines, infrastructure and production readiness.
---

# Delivery and operations

## Choose the smallest platform that fits

| Need | Consider |
|---|---|
| Static or content site | Cloudflare, Netlify, Vercel |
| Next.js or similar full-stack app | Vercel, Cloudflare, or a Node container |
| API with workers and a database | Render, Railway, Fly.io, Google Cloud Run, AWS ECS |
| Own server, low cost, small team | VPS with Coolify, Dokploy or Kamal |
| Odoo or ERPNext | Vendor cloud, or the official container setup on a VPS |
| Many services and a platform team | Managed Kubernetes. Not before that. |

Compare price at real load, data location, backups, support and ease of leaving. Label prices with the date you checked them.

## Pipeline

1. Install from the lockfile, lint, type check, unit tests, integration tests, build, end-to-end smoke test, deploy to staging, approval, production.
2. Build once and promote the same artifact.
3. Pin third-party CI actions to a full commit hash. Give the job token the fewest permissions. Use short-lived cloud login (OIDC) instead of stored keys.
4. Scan for secrets, vulnerable packages and container issues. Set a minimum package release age.
5. Never run untrusted pull request code with secrets.

## Containers

Small official base image pinned by digest, multi-stage build, non-root user, health check, no secrets in layers, handles the stop signal.

## Environments

Separate accounts or projects for production. Configuration comes from the environment. Provide `.env.example` with names only. Secrets live in a secret manager.

## Production readiness

- [ ] Rollback was rehearsed, and database changes are backward compatible
- [ ] Backups run, and a restore was tested
- [ ] Error tracking, uptime check, logs and key metrics work
- [ ] Alerts reach a named person
- [ ] HTTPS, security headers, rate limits, budget alert
- [ ] Runbook covers deploy, rollback, restore, key rotation and incident contacts

## Approval

Prepare and validate everything. Return the exact production command and its effect. The user runs it or approves it.
