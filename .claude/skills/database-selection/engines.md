# Engine guide

Checked 2026-12-21. Verify versions, limits, prices and licences before you commit. Items marked "verify" change often.

## Relational

| Engine | Choose when | Avoid when | Notes |
|---|---|---|---|
| **PostgreSQL** | Complex queries, strict data rules, JSON plus relations, maps (PostGIS), vectors (pgvector), row-level security | The product or host requires MySQL. Very large connection counts without a pooler. | Permissive licence. Broad managed hosting. 19.0 is new, 18.x is the calmer pick. |
| **MySQL** | Web apps with simple, frequent reads, PHP stacks, teams that know it, large replica fleets, Vitess sharding | You need rich extensions, row-level security or built-in vector search (verify) | GPL or commercial. Use the 9.7 LTS line, not the quarterly 26.x innovation line. |
| **MariaDB** | ERPNext, WordPress, open-source MySQL-style hosting | You need exact MySQL 8 or 9 behaviour. The two have drifted apart. | GPL. Use an LTS line such as 12.3. |
| **SQL Server** | Microsoft shop, .NET, Power BI, Active Directory, vendor products that require it | Tight budget, no Microsoft skill | Commercial. Express is free with size limits (verify). 2025 has a vector type. |
| **Oracle** | Existing Oracle estate, very large regulated systems | New small or medium projects | Commercial and costly. Check licence terms with care. |
| **SQLite** | Mobile, desktop, local tools, tests, small sites on one server | Many concurrent writers, several app servers | Public domain. Hosted variants: Turso, Cloudflare D1. |
| **CockroachDB, YugabyteDB, Spanner, Aurora DSQL** | Writes in several regions, survival of a region loss | One region is enough, which is most projects | Higher latency and cost per transaction. Check SQL compatibility and licence. |

## NoSQL

| Engine | Choose when | Avoid when | Notes |
|---|---|---|---|
| **MongoDB** | Catalogues, content, event payloads, varied nested documents read whole | Many cross-record relations, accounting, heavy ad hoc reporting | Supports multi-document transactions, but a design that needs them everywhere should be relational. SSPL licence. |
| **DynamoDB** | AWS, known key access, extreme or bursty scale, little operations work | Access patterns are still unclear, ad hoc queries | Design every query first. Locked to AWS. |
| **Firestore** | Mobile apps with live sync and offline use | Complex queries, reporting, cost control on heavy reads | Billed per operation. Locked to Google. |
| **Cassandra, ScyllaDB** | Huge write volume over many nodes | Small teams, changing queries, joins | High operating effort. |
| **Redis, Valkey** | Cache, sessions, rate limits, queues | As the only copy of important data | Valkey is BSD. Redis 8 has several licence options (verify). |

## Special purpose, beside a main database

| Need | Try first | Then consider |
|---|---|---|
| Full-text search | Main database's own search | Meilisearch, Typesense, OpenSearch, Elasticsearch |
| Vector search | pgvector, or the main engine's own vector type | Qdrant, Milvus, Weaviate, Pinecone |
| Analytics | Read replica with materialised views | ClickHouse, BigQuery, Snowflake. DuckDB for files and local analysis. |
| Time-series | Partitioned tables | TimescaleDB, ClickHouse, InfluxDB |
| Graph | Recursive SQL queries | Neo4j, Memgraph |
| Files | Object storage with the path in the database | Never store large files in table rows |

## Hosting options for the common engines (verify plans)

- PostgreSQL: Neon, Supabase, AWS RDS and Aurora, Google Cloud SQL, Azure, PlanetScale, self-hosted
- MySQL: PlanetScale, AWS RDS and Aurora, Google Cloud SQL, Azure, self-hosted
- SQL Server: Azure SQL, AWS RDS, self-hosted
- MongoDB: Atlas, self-hosted. Compatible services do not support every feature.

## Common project answers

| Project | Usual result | Changes when |
|---|---|---|
| Custom ERP or CRM | PostgreSQL | Microsoft shop: SQL Server |
| SaaS with many tenants | PostgreSQL with tenant ID and row-level security | Strict isolation: one database per tenant |
| WordPress site | MariaDB or MySQL | No real choice here |
| Laravel or PHP app on shared hosting | MySQL or MariaDB | VPS or cloud: PostgreSQL is open too |
| Product catalogue with varied attributes | PostgreSQL with JSONB, or MongoDB | Orders and stock still belong in SQL |
| Mobile app, offline first | SQLite on the device with a synced server database | Simple live sync: Firestore |
| Chat or activity feed at very large scale | PostgreSQL first, wide-column later | Volume is proven, not hoped for |
| Small internal tool | SQLite or PostgreSQL | More than one server: PostgreSQL |
| Brochure website | No database | Editors need a CMS |
