---
name: test-strategy
description: Decide what to test at which level and write reliable unit, integration, end-to-end, accessibility and load tests. Use when adding tests, fixing flaky tests or checking acceptance criteria.
---

# Test strategy

## Decide by risk

Test hardest where a failure costs money, data, trust or access: payments, permissions, stock and ledger postings, data migration, sign-in.

| Level | Use for | Tools to consider |
|---|---|---|
| Unit | Business rules, calculations, parsing | Vitest, Jest (existing), pytest, PHPUnit or Pest, xUnit |
| Property | Rules with many inputs: rounding, allocation, state machines | fast-check, Hypothesis |
| Integration | API plus a real database | Testcontainers, framework test client |
| Component | UI behaviour and states | Testing Library, Vitest browser mode, Storybook |
| End to end | The few journeys that must never break | Playwright |
| Contract | Services owned by different teams | OpenAPI validation, Pact |
| Accessibility | Every key screen | axe with Playwright, plus a keyboard check by hand |
| Load | Known traffic targets | k6 |

Keep the project's existing tools. Check new ones with the stack-radar skill.

## Rules

- Each acceptance criterion maps to at least one test. List the mapping, and list criteria without a test.
- Test behaviour, not internal structure. Find elements by role and label.
- Use the real database engine in integration tests. Mock only outside services.
- Each test makes its own data and runs in any order. No fixed sleeps. Control the clock and random values.
- A bug fix starts with a test that fails for the right reason.
- Never weaken, skip or delete a test to get a pass. Report a flaky test with its cause.
- Coverage shows what was not run. It does not prove quality.
- Do not copy real customer data into tests.

## Always include

No permission, another tenant's record, empty and very large input, duplicate submit, lost connection, expired session, two users editing the same record, time zones and daylight saving.

## Load tests

Run only against an environment that you were told to test. Never against production or a third party without approval.
