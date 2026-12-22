---
name: requirements-discovery
description: Turn a client idea into clear, testable requirements with user stories, scope limits and measurable quality targets. Use at the start of a project or feature.
---

# Requirements discovery

## Find out

1. **Problem**: who has it, what they do today, what it costs them.
2. **Outcome**: one measurable result that means success.
3. **Users and roles**: who uses it, what each may see and do.
4. **Core flows**: the three to five journeys that must work on day one.
5. **Data**: main records, expected volume in year one, imports, retention, personal data.
6. **Integrations**: payments, email, accounting, identity, existing systems.
7. **Limits**: budget, deadline, team skills, hosting, countries, languages, regulations.

Ask at most seven questions in one round, most important first. Offer a default answer for each so the client can reply "yes".

## Write

- **Stories**: `As a <role>, I want <action>, so that <benefit>`. Give each an ID such as `US-01`.
- **Acceptance criteria**: Given / When / Then. Cover the normal case, an empty state, an error and a permission failure.
- **Priority**: Must, Should, Could, Won't. If more than 60 percent is Must, challenge it.
- **Quality targets**, with numbers: response time, concurrent users, uptime, recovery time, accessibility level (WCAG 2.2 AA by default), supported browsers.
- **Out of scope**: an explicit list. This prevents most disputes.
- **Assumptions and open questions**: each with an owner.

## Check before finishing

- Could a tester decide pass or fail from each criterion without asking you?
- Is every vague word (fast, easy, secure, modern) replaced with something measurable?
- Does a mature product already cover this? If so, say so. Buying can beat building.
- Do the requirements describe the need, not a chosen technology?
