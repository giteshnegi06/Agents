---
name: ux-flows
description: Design user journeys, information architecture, navigation and wireframes, and check them for usability. Use before visual design, or when users struggle with an existing flow.
---

# UX flows

## Method

1. List the main user types and the job each one is trying to finish.
2. Draw each core journey as a Mermaid flowchart: entry, steps, decisions, success, failure, way back.
3. Remove steps. For each field and screen ask: what breaks if this is gone?
4. Define the structure: sitemap or app map, navigation, page names in the user's words.
5. Make low-fidelity wireframes in ASCII or plain HTML. Mark the one primary action on each screen.

## Every screen needs these states

Empty, loading, partial, error, no permission, success, and very long content.

## Patterns

- Forms: one column, labels above fields, validate after leaving a field, keep entered data after an error, say how to fix it.
- Tables in business apps: search, saved filters, column choice, bulk actions, keyboard use, export. Keep density high for daily users.
- Destructive actions: prefer undo. Confirm only when undo is impossible, and name the item.
- Mobile: main actions within thumb reach, targets at least 24 by 24 CSS pixels (WCAG 2.2 AA), 44 preferred.
- AI features: show what the system is doing, let users edit the result, and make it easy to undo.

## Evidence

Separate evidence from opinion. Label each finding as observed, reported by the client, or a heuristic. Never invent interviews, quotes, personas with false data, or usage numbers. If no research exists, say so and propose a test with five users.
