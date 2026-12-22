---
name: database-selection
description: Choose the right database for a project by comparing SQL and NoSQL engines, including PostgreSQL, MySQL, MariaDB, SQL Server, Oracle, SQLite, MongoDB, DynamoDB, Redis, search, analytics, graph and vector stores. Use before any schema work or when a database no longer fits.
---

# Database selection

The project decides, not habit. Follow all five steps and show the comparison.

## Step 1: Collect facts

| Fact | Why it matters |
|---|---|
| Main records and how they relate | Many relations favour SQL |
| The ten most common reads and writes | The access pattern decides the model |
| Which operations must succeed or fail together | Transactions |
| Size and traffic now, and in two years | Rules out both small and oversized choices |
| Read and write mix, response time target | Indexes, caching, engine type |
| Reports and ad hoc questions | Strong point of SQL and column stores |
| Structure: fixed, varied, or defined by users | JSON columns or documents |
| Full-text, vector, map or time-series needs | Extension or special engine |
| Data location, privacy, audit rules | Hosting and engine limits |
| Existing systems, team skill, budget, licences | Often the real deciding factor |

If a fact is missing, state an assumption and say how the answer would change. Do not invent traffic numbers.

## Step 2: Apply hard limits

These end the discussion when they apply:

- **Odoo** needs PostgreSQL.
- **ERPNext and Frappe** use MariaDB as the main supported engine. Check current PostgreSQL support before you rely on it.
- **WordPress and WooCommerce** need MySQL or MariaDB.
- **Twenty CRM** uses PostgreSQL with Redis.
- **Microsoft Dynamics** and many .NET line-of-business products expect SQL Server.
- The host may offer only certain engines. Shared PHP hosting usually means MySQL or MariaDB.
- An existing healthy database stays unless measured evidence shows that it cannot do the job.

Check the vendor's current documentation for the exact supported versions.

## Step 3: Pick the family

| The data looks like | Family |
|---|---|
| Orders, invoices, stock, users, bookings, permissions | Relational |
| Self-contained documents with varied shape, read as one unit | Document, or JSON columns in a relational database |
| Very high traffic by a known key, simple access | Key-value or wide-column |
| Cache, sessions, rate limits, queues, leaderboards | In-memory store beside the main database |
| Reports over hundreds of millions of rows | Column store beside the main database |
| Metrics and sensor readings | Time-series |
| Deep relationship questions: fraud rings, networks | Graph |
| Typo-tolerant search, facets, ranking | Search engine beside the main database |
| Meaning-based search for AI | Vector index, usually inside the main database first |

ERP, CRM, finance, stock and booking systems are relational. Choose otherwise only with strong written evidence.

## Step 4: Compare real candidates

Read [engines.md](engines.md) for strengths, limits and licence notes. Compare two or three engines that passed Step 2. Score each from 1 to 5, multiply by the weight, and adjust weights to the project:

| Criterion | Default weight |
|---|---|
| Fits data model and access patterns | 5 |
| Correctness and transactions | 5 |
| Team skill and ecosystem | 4 |
| Running effort and hosting choice | 4 |
| Cost and licence at two-year size | 3 |
| Growth headroom | 3 |
| Special features needed | 2 |
| Ease of leaving | 2 |

Explain each score in a few words. When totals are within about 10 percent, treat it as a tie and take the one that the team knows best.

## Step 5: Decide and record

- Choose **one** main database. Add a second engine only when a measured need or a clear requirement cannot be met by the first. Each extra store adds backups, monitoring and sync errors.
- If nothing in the facts points elsewhere, PostgreSQL is a sound general choice. Say openly that it is the default and not a finding.
- Choose the version with the stack-radar skill: `--eol postgresql mysql mariadb mongodb mssqlserver`. For production prefer a long-term or patched release over a brand-new major.
- Choose the host separately from the engine. Compare managed, serverless and self-hosted on location, backups, point-in-time recovery, connection limits and price.

Write the decision in `docs/agents/07-database.md`:

`Facts and assumptions / Hard limits / Candidates and scores / Decision / Why not the others / Version and host / Risks / What would make us change`
