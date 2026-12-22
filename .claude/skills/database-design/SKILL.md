---
name: database-design
description: Design schemas, indexes, migrations, tenant isolation, backups and query performance for the chosen database. Use after the engine is chosen, or when changing or tuning an existing database.
---

# Database design

Read the guide for the chosen engine before you design:

- PostgreSQL: `.claude/skills/supabase-postgres-best-practices/SKILL.md`. It applies to any host. Skip the Supabase-only notes elsewhere.
- MySQL: `.claude/skills/mysql/SKILL.md`. It is mostly valid for MariaDB. Check differences, such as collations and JSON.
- MongoDB: `.claude/skills/mongodb-schema-design/SKILL.md`
- Others: read the official documentation.

## Relational rules

- Start at third normal form. Denormalise only for a measured slow query, and note how the copy stays correct.
- Put rules in the database: primary and foreign keys, `NOT NULL`, `UNIQUE`, `CHECK`.
- Money: exact decimal or integer minor units, plus currency. Never float.
- Time: store UTC with a time zone aware type. Store a plain date for a plain date, such as an invoice date.
- Keys: `bigint` identity by default. UUIDv7 when IDs are created outside the database or shown in public.
- Posted financial and stock records are never updated or deleted. Correct them with a reversing entry.
- Index foreign keys and the real query filters. Remove unused indexes. Prove the benefit with `EXPLAIN ANALYZE`.

## Tenants and access

- Shared tables: every table has a tenant ID, every unique rule includes it, and row-level security enforces it where available.
- The app login must not own the tables and must not be able to bypass row-level security.

## Migrations

1. Every change is a versioned migration file in the repository.
2. Use expand and contract: add new, write to both, backfill in batches, switch reads, remove old in a later release.
3. Avoid long locks. Set a lock timeout. Build indexes online.
4. Test on a copy with realistic volume. Record the time taken and the way back.
5. Never run a destructive or production migration yourself. Return it for approval with the backup status and rollback plan.

## Operations

Backups with point-in-time recovery, a tested restore, connection pooling, slow query logging, alerts on storage and replication delay, and a retention rule for personal data.

## Deliver

Mermaid ER diagram, table list with purpose, index list with the query that each index serves, migration files, seed data with invented values only, and volume estimates marked as estimates.
