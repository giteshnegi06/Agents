---
name: frontend-build
description: Build accessible, fast and typed web interfaces with current React, Next.js, Vue, Svelte or Astro practice. Use when writing or changing frontend code.
---

# Frontend build

## Before code

1. Read the manifest, folder layout, lint rules and two similar components. Copy their conventions.
2. For a new project, use the framework's official create command with the versions chosen in `03-architecture.md`.
3. Read `.agents/skills/stack-radar/snapshot.md` for breaking changes in the majors you use.

## Structure

- Group by feature, not by file type. Shared code moves out only on its second real use.
- Server first. Add client code only where interaction needs it.
- Keep these apart: server data (TanStack Query or framework loaders), URL state (filters, tabs, page), form state, local UI state. A global store is the last choice.
- Validate at every boundary with a schema (Zod, Valibot or the project's choice). Share the schema with the server.
- TypeScript strict. No `any` to silence an error.

## Every component

- Semantic HTML first. Full keyboard use, visible focus, a name for every control.
- Loading, empty, error and long-content states.
- Tokens only. No raw colours or one-off spacing.
- Works at 320 px width and at 200 percent zoom.

## Performance

- Set image sizes. Never lazy-load the main image. Load at most two font families.
- Avoid request waterfalls. Fetch in parallel and stream slow parts.
- Split heavy parts such as charts, editors and maps.
- Virtualise long lists.

## Security in the browser

- Hiding a button is not access control. The server must check.
- No secrets in client code. Any `NEXT_PUBLIC_` or `VITE_` value is public.
- Keep session tokens in `HttpOnly` cookies. Sanitise any HTML from users.

## Done when

Type check, lint, tests and production build pass, and the screen was seen in a real browser with a clean console. Report any step you could not run.
