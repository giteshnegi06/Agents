---
name: backend-build
description: Build secure, reliable APIs, business logic, authentication, background jobs and integrations. Use when writing or changing server code in Node.js, Python, PHP, .NET, Java or Go.
---

# Backend build

## Structure

- Thin transport layer, business rules in plain functions, data access behind a small interface.
- Validate every input at the boundary. Return typed, stable errors. Use RFC 9457 problem details for HTTP APIs.
- Publish an OpenAPI document, or use end-to-end types when one team owns both sides.

## Access control

- Check permission on every request, on the server, against the specific record. Test that user A cannot read user B's record by changing an ID.
- In multi-tenant systems, take the tenant from the session, never from the request body. Add row-level security where the database supports it.
- Use a maintained identity library or provider. Do not write password hashing or session logic yourself. Offer passkeys. Hash passwords with Argon2id when you must store them.

## Reliability

- Set a timeout on every outside call. Retry only safe operations, with backoff and jitter.
- Accept an idempotency key for payments, orders and other create operations.
- Verify webhook signatures on the raw body, store the event ID, reply fast, and process in a queue.
- When a database change must also send a message, use an outbox table.
- Store money as integer minor units or fixed decimals, with the currency. Store times in UTC. Keep the user's time zone separately.
- Use cursor pagination for lists that grow. Put a limit on everything: page size, upload size, request rate.

## Jobs

| Need | Consider |
|---|---|
| Simple jobs, PostgreSQL already present | pg-boss, Graphile Worker or the framework's queue |
| High volume with Redis or Valkey | BullMQ, Sidekiq, Celery or Laravel Horizon |
| Long workflows with steps and waits | Temporal, Inngest or the host's workflow service |

## AI features

Treat model output as untrusted input. Give tools the user's own permissions, never more. Set cost and step limits. Keep a small evaluation set and run it when the prompt or model changes.

## Done when

Tests cover the normal path, invalid input, no permission, and a failed dependency. Logs carry a request ID and no secrets or personal data. Type check, lint and tests pass.
