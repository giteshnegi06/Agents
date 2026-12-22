---
name: release-review
description: Review a change for correctness, security, data safety and maintainability before merge or release, using OWASP Top 10 2025. Use for diffs, pull requests and pre-release checks.
---

# Release review

## Order of work

1. Read the requirement, then the full diff, then the code around it.
2. Correctness: does it do what the story says, including failure paths?
3. Security: use the list below.
4. Data: migrations, locks, data loss, way back.
5. Tests: would they fail if the code were wrong?
6. Clarity: names, dead code, needless abstraction. Skip style points that a formatter handles.

## OWASP Top 10:2025

| ID | Category | Look for |
|---|---|---|
| A01 | Broken Access Control | Missing owner or tenant check, changed IDs, server-side request forgery |
| A02 | Security Misconfiguration | Debug on, open storage, loose CORS, missing headers |
| A03 | Software Supply Chain Failures | New or odd packages, no lockfile, unpinned CI actions, install scripts |
| A04 | Cryptographic Failures | Weak hashing, home-made crypto, secrets in code |
| A05 | Injection | SQL, HTML, shell, template and prompt injection |
| A06 | Insecure Design | No rate limit, abuse of business flow |
| A07 | Authentication Failures | Session handling, reset flow, weak recovery |
| A08 | Software or Data Integrity Failures | Unsigned webhooks, unsafe deserialisation, unchecked updates |
| A09 | Security Logging and Alerting Failures | No audit of key actions, secrets in logs |
| A10 | Mishandling of Exceptional Conditions | Access allowed on error, swallowed errors, partial writes |

For AI features also check: tool permissions, untrusted content reaching tools, output rendered as HTML, and cost limits.

## Finding format

`Severity | file:line | problem | how it fails or is exploited | smallest fix`

- **Blocker**: exploit, data loss, wrong money, or broken core flow
- **Major**: likely bug or missing check
- **Minor**: worth fixing, does not block

Report only what you can support from the code. Mark doubts as "needs verification". No finding is a valid result. Finish with one verdict: **approve**, **approve after fixes**, or **block**.
