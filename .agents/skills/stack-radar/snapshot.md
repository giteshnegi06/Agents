# Market snapshot, checked 2026-12-21

Versions came from the npm registry, PyPI, GitHub releases and endoflife.date on that date. Run the version script for current values.

## Traps between current majors

| Item | State on 2026-12-21 | What to do |
|---|---|---|
| TypeScript 7.1.2 | Native Go compiler. 7.0 shipped without the programmatic API that many tools use. | `typescript-eslint` 8.77.0 accepts only `>=4.8.4 <6.1.0`. Either stay on TypeScript 6.0 with it, or lint with Biome or Oxlint. |
| Prisma 8.0.0-rc.45 | The npm `latest` tag points to a release candidate. | Pin Prisma 7 (`prisma@prev`, 7.10.1) for production, or accept the RC on purpose. |
| Drizzle ORM 0.45.4 | 1.0 is still a release candidate. | Pin 0.45.x for production. |
| Next.js 16.5.3 | `middleware.ts` is deprecated in favour of `proxy.ts`. Turbopack is the default bundler, so a custom webpack config fails the build without `--webpack`. Request APIs are async. | Follow the version 16 upgrade guide. |
| Hono 5.0.4 | Released 2026-12-08. ESM only, runtime adapters moved to `@hono/*` packages. | Read the migration guide. Consider 4.x for a cautious production start. |
| NestJS 12.7.4 | ESM packages, Standard Schema support. Needs Node 20.19+ or 22.12+. | Upgrade with `nest upgrade --dry-run` first. |
| SvelteKit 3.5.3 | Needs Node 22+ and TypeScript 6+. `base`, `assets` and `resolveRoute` left `$app/paths`. | Read the migration guide. |
| Astro 7.5.2 | Vite 8. HTML whitespace now follows JSX rules by default. | Check inline spacing after an upgrade. |
| Vitest 5.1.2 | Needs Node 22+ and Vite 6.4+. The `sequential` option is gone. `toHaveTextContent` is strict. | Update old tests. |
| MSW 3.0.13 | ESM only, Node 22+. `onUnhandledRequest` is now `onUnhandledFrame`. GraphQL moved to `msw/graphql`. | Update handlers. |
| AI SDK 7.1.16 | ESM only. `stepCountIs` is now `isStepCount`. | Read the migration guide. |
| Storybook 11.0.7 | Major released 2026-12-01. | Use its automated upgrade. |

## Versions by area

- Web frameworks: Next.js 16.5.3, React 19.3.1, React Router 8.5.5, TanStack Start 1.170.1, Vite 8.4.5, Astro 7.5.2, Nuxt 4.7.1, Vue 3.5.48, SvelteKit 3.5.3, Svelte 5.63.0, Angular 22.3.4
- UI: Tailwind CSS 4.3.5, shadcn CLI 4.24.1, Base UI 1.10.0, Radix UI 1.9.1, React Aria Components 1.23.0, Lucide 1.94.0, Style Dictionary 5.8.1
- Motion and 3D: Motion 15.0.3, GSAP 3.15.1, Lenis 1.3.32, Three.js 0.188.0, React Three Fiber 9.8.2
- State, data, forms: TanStack Query 5.108.9, TanStack Table 9.3.3, TanStack Form 1.33.6, React Hook Form 7.94.0, Zustand 5.1.0, Zod 4.6.7, Recharts 3.11.3, AG Grid 37.0.0
- Mobile and desktop: Expo 58.1.4, React Native 0.89.1, Tauri 2.13.1, Electron 45.8.2
- Backend: Fastify 5.12.10, Express 5.3.0, tRPC 11.37.2, Better Auth 1.7.31, BullMQ 6.9.0, Inngest 4.28.1, Temporal client 1.28.0, FastAPI 0.168.4, Django 6.1.4, SQLAlchemy 2.1.10
- Quality: Playwright 1.66.1, Cypress 16.6.0, Testing Library React 16.3.3, Testcontainers 12.2.3, fast-check 5.0.1, k6 2.4.0, Lighthouse 13.9.1, axe-core Playwright 4.14.1
- Tooling: pnpm 12.30.1, Bun 1.5.0, Turborepo 2.11.17, Biome 2.6.11, Oxlint 1.98.0, ESLint 10.17.0, uv 0.14.0, Ruff 0.17.8
- Operations: Sentry Node 11.29.0, Wrangler 4.176.1, OpenTofu 1.13.12, Coolify 4.7.13, Kubernetes 1.38
- Runtimes: Node.js 26 and 24 (both LTS), Python 3.15 and 3.14, PHP 8.6 and 8.5, Laravel 13, .NET 11 and .NET 10 LTS

## Database engines

| Engine | Current | Production pick |
|---|---|---|
| PostgreSQL | 19.0, released 2026-11-19 | 18.x until 19 has patch releases and your host supports it |
| MySQL | 26.10 innovation, 9.7 LTS | 9.7 LTS |
| MariaDB | 13.1 rolling, 12.3 LTS | 12.3 LTS |
| SQL Server | 2025 (17.0) | 2025 |
| MongoDB | 9.0.9 | 9.0 |
| Redis / Valkey | 8.12 / 9.2 | Either. Check the licence. |
| SQLite | 3.55.0 | 3.55.0 |
| Elasticsearch | 9.6 | 9.x |

## Direction of the market

- Headless primitives plus owned component code (shadcn style) lead new React work. shadcn supports Base UI, Radix and React Aria as the base layer.
- Design tokens have a stable format, 2025.10, from the W3C Design Tokens Community Group. It is a Community Group report, not a W3C standard. Figma, Penpot, Tokens Studio and Style Dictionary support it.
- OWASP Top 10:2025 added Software Supply Chain Failures (A03) and Mishandling of Exceptional Conditions (A10).
- Odoo 20 was released in September 2026. ERPNext 16 is available.
