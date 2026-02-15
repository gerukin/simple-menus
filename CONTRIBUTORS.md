# Contributor Guide

This guide is for contributors and maintainers of this repository.

For package usage docs, see [`README.md`](./README.md).

## Repo Map

- `src/index.ts`: public API surface for the package.
- `src/examples/kitchen-sink.ts`: interactive contributor kitchen sink.
- `src/examples/kitchen-sink-scenarios.ts`: kitchen sink scenario matrix definitions.
- `src/examples/kitchen-sink-check.ts`: non-interactive kitchen sink integrity checks.
- `tests/index.test.ts`: unit test coverage for the exported API.
- [`./.agents/skills/prepare-release/SKILL.md`](./.agents/skills/prepare-release/SKILL.md): release prep workflow for agents.
- [`./CHANGELOG.md`](./CHANGELOG.md): user-facing release notes.
- [`./README.md`](./README.md): downstream user docs.
- [`./AGENTS.md`](./AGENTS.md): agent-specific repo orientation and maintenance expectations.

## Local Quality Gates

Run before opening or merging changes:

```sh
npm run format:check
npm run lint
npm test
npm run sample:menus:check
```

Run interactive visual inspection when menu behavior/options changed:

```sh
npm run sample:menus
```

## Kitchen Sink Expectations

The kitchen sink should be updated whenever supported menu capabilities change.

It must continue to cover:

- option-combination matrix scenarios
- filtering modes
- dynamic source behavior
- multi-select behavior
- prompt wrapper behavior (`ask`, `askYesNo`, `askSecret`)

## Release Workflow (Fix-First Policy)

Release checks:

```sh
npm run release:check
```

If `release:check` or manual kitchen sink review finds issues:

1. Fix the issues.
2. Commit those fixes first.
3. Re-run checks.
4. Only then perform version bump in a separate commit.

Release commands:

```sh
npm run release:check
npm run sample:menus
# update CHANGELOG.md
npm version patch   # or minor / major
git push
git push --tags
```

Do not combine bugfix/docfix/sample updates with the version bump commit.

## Documentation Sync Policy

When behavior, APIs, scripts, or release process changes, update all relevant docs in the same change:

- [`./README.md`](./README.md) (downstream users)
- [`./CONTRIBUTORS.md`](./CONTRIBUTORS.md) (contributors/maintainers)
- [`./AGENTS.md`](./AGENTS.md) (agent orientation and guardrails)
- [`./CHANGELOG.md`](./CHANGELOG.md) (user-facing change summary)
