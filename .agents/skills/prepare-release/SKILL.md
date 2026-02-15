---
name: prepare-release
description: Use when preparing a new package version for release. Includes docs and changelog validation, commit-to-changelog analysis, exact quality gates (`release:check` + kitchen sink), and end-user focused release notes.
---

# Prepare Release

Use this skill when asked to prepare or validate a package release.

## Goal

Produce a release-ready state where:
- all user-facing changes since the last release are captured in `CHANGELOG.md`
- docs are updated for any changed behavior/API
- quality gates pass (`release:check`)
- version bump and tag strategy are clear and consistent
- version bump commit and tag are created via `npm version` (single source of truth)
- release fixes and version bump are committed separately

## Workflow

Follow this sequence exactly.

### 1) Establish release baseline

1. Identify the current package version from `package.json`.
2. Identify the previous released version:
   - prefer latest git tag (`vX.Y.Z` or `X.Y.Z`)
   - if no tags exist, treat as first release
3. Determine commit range to analyze:
   - from previous release tag to `HEAD`
   - if first release, use all commits

Commands:

```sh
git tag --sort=-v:refname
git log --oneline <last-tag>..HEAD
```

### 2) Analyze commits for user impact

For each commit in range, classify as:
- user-facing behavior/API change
- bug fix affecting users
- docs-only change
- internal-only refactor/chore/test with no user impact

Create a concise release-notes draft from user-impacting commits only.

Rules:
- do not include internal code movement unless users feel a difference
- collapse related commits into one user-facing bullet
- prefer outcome language over implementation language

### 3) Validate changelog quality

Open `CHANGELOG.md` and ensure:
- an `Unreleased` section exists
- new version section has date and semantic heading
- entries are understandable to package consumers
- entries avoid internal-only noise

End-user writing standard:
- good: "Added `menuSeparator` export for explicit separators in menu choices."
- bad: "Refactored menu mapping logic and symbols."

Each entry should answer:
- what changed for the user?
- why it matters?
- what they may need to update?

### 4) Validate documentation completeness

Check docs that users and contributors rely on:
- installation instructions still match release/tag strategy
- code examples compile conceptually with current API names and signatures
- behavior notes reflect real runtime behavior
- version/update instructions are accurate
- contributor kitchen-sink docs reflect current supported options and demos
- `README.md` remains downstream-user focused
- `CONTRIBUTORS.md` reflects contributor and release workflow
- `AGENTS.md` reflects repo map, commands, and guardrails

When APIs change, ensure examples and type references are updated in the same change.

### 5) Release preflight (mandatory)

Before running release checks or bumping:

1. Confirm working tree status.
2. Ensure no unrelated unstaged/staged changes exist.
3. If npm cache permission issues are known on this machine, use temporary cache override for all release commands.

Commands:

```sh
git status --short --branch
# optional, recommended when npm cache ownership is unreliable:
export NPM_CONFIG_CACHE=/tmp/.npm-cache
```

Rules:
- `npm version` requires a clean working tree.
- Commit changelog/release-doc updates first, then run `npm version`.
- Do not hand-edit `package.json` version before `npm version`.

### 6) Run quality gates (exact commands)

Run this exact sequence:
1. `npm run release:check` (or `NPM_CONFIG_CACHE=/tmp/.npm-cache npm run release:check`)
2. `npm run sample:menus` (or `NPM_CONFIG_CACHE=/tmp/.npm-cache npm run sample:menus`) for manual visual inspection and spot-checks

If any command fails:
- stop release recommendation
- summarize failure cause and required fix

`release:check` already enforces:
- formatting check
- linting
- tests
- kitchen-sink combination integrity check
- build output generation
- package dry-run validation

### 7) Fix-first commit policy (mandatory)

If any issue is found in docs, lint, tests, kitchen sink, build, or packaging:
- fix it first
- commit those fixes first
- rerun `npm run release:check`
- rerun `npm run sample:menus` if menu option coverage changed
- ensure `README.md`, `CONTRIBUTORS.md`, `AGENTS.md`, and `CHANGELOG.md` are all updated as needed

Only when checks are green:
- ensure working tree is clean
- proceed with version bump
- do not combine bugfix/docfix/sample fixes with the version bump commit

### 8) Perform version bump and tag

Use `npm version` as the only mechanism for release commit + tag creation:

```sh
npm version patch -m "chore(release): %s"   # or minor / major
```

This creates:
- version file changes (`package.json`, `package-lock.json`)
- a release commit
- a matching git tag

Do not create a second manual tag unless recovering from a failed/partial run.

Recovery guidance if `npm version` fails after mutating files:
1. Inspect status (`git status --short`).
2. Confirm version fields and lockfile updates are consistent.
3. Re-run quality gates if needed.
4. Commit version files manually with `chore(release): X.Y.Z`.
5. Create tag manually: `git tag -a vX.Y.Z -m "vX.Y.Z"`.

### 9) Final release readiness report

Provide:
- release status (`ready` / `not ready`)
- commit range reviewed
- user-facing changes included in changelog
- docs verification result
- quality gate results
- exact next commands to release

Release commands template:

```sh
git status --short --branch
# optional: export NPM_CONFIG_CACHE=/tmp/.npm-cache
npm run release:check
npm run sample:menus
# update CHANGELOG.md
npm version patch -m "chore(release): %s"   # or minor / major
git push
git push --tags
```

## Changelog Curation Rules

Always optimize for package users:
- include: new features, behavioral changes, bug fixes, deprecations, removals
- exclude: pure refactors, renames, formatting, test harness changes, tooling churn
- include migration notes when behavior/API changed
- keep bullets short, specific, and action-oriented

Preferred sections:
- `Added`
- `Changed`
- `Fixed`
- `Deprecated` (if needed)
- `Removed` (if needed)

## Output Template

Use this structure in your response:

1. `Release readiness`: ready or not ready
2. `Range reviewed`: `<tag>..HEAD` (or first release)
3. `User-facing changes`: bullet list
4. `Docs check`: pass/fail + notes
5. `Quality gates`: `release:check` + manual kitchen-sink status
6. `Fix-first policy`: confirm whether additional fix commits are required before version bump
7. `Changelog adjustments needed`: bullet list (or "none")
8. `Next commands`: exact commands to run
