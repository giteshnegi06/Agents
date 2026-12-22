---
name: stack-radar
description: Check current library, framework, runtime and database versions before choosing or installing any dependency. Use when picking a stack, adding a package, upgrading, or judging whether a tool is still maintained.
---

# Stack radar

Your training data is older than the market. Never pick a version from memory.

## Before you choose or install

1. Read the project's own manifest and lockfile first. An existing project keeps its stack unless the task is to change it.
2. Run the live check:

```bash
node "${CLAUDE_SKILL_DIR}/scripts/check-versions.mjs" next react tailwindcss
node "${CLAUDE_SKILL_DIR}/scripts/check-versions.mjs" --package ./package.json
node "${CLAUDE_SKILL_DIR}/scripts/check-versions.mjs" --pypi django fastapi
node "${CLAUDE_SKILL_DIR}/scripts/check-versions.mjs" --eol postgresql nodejs
```

3. For a major version you do not know well, read its official migration guide or release notes with WebFetch or WebSearch before writing code. Do not write the old API from memory.
4. Read [snapshot.md](snapshot.md) for known traps between current majors. It is dated. If live results differ, the live results win.

## Choosing rules

- Prefer, in order: what the project already uses, the platform's built-in feature, then a maintained library.
- Reject a package that is deprecated, has no release in 18 months without being finished software, or has an unsuitable licence.
- The npm `latest` tag can point to a prerelease. The script flags this. Use the newest stable version in production.
- Do not adopt a new major in its first weeks for production work unless the user asks. Wait for the first patch releases.
- Check peer ranges before mixing majors. A forced install is not a fix.
- Do not install a version published in the last few days. Use pnpm `minimumReleaseAge` or the equivalent. Most malicious releases are caught in that window.
- Check the exact package name. Invented or misspelled names are an attack route.

## Report

State each chosen package with its version, one reason, and the date you checked.
