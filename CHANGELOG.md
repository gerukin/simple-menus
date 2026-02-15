# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Release prep guidance now requires clean-tree preflight before `npm version`, recommends temporary npm cache override when needed, and standardizes `npm version ... -m "chore(release): %s"` as the commit+tag path.

## [0.2.0] - 2026-02-15

### Added

- Contributor kitchen sink browser (`npm run sample:menus`) to visually inspect all menu option combinations.
- Kitchen sink integrity check (`npm run sample:menus:check`) with 162-combination coverage validation.
- Release quality gate command (`npm run release:check`) to enforce format, lint, test, sample checks, build, and package dry-run.
- New prompt wrapper: `ask(message, defaultValue?)`.
- New multi-select wrapper: `multiSelectMenu(...)` with action execution and value return support.
- Expanded menu capabilities from the reference implementation:
  - value-based select choices
  - dynamic choice providers for `selectMenu`
  - filtering modes (`filterable`, `manualFiltering`, `debounceTimeout`, `searchDescription`, `defaultFilterValue`)
  - retry helper option (`addRetryOption`)
  - page size control for select and multi-select menus
- New contributor-focused docs split:
  - `CONTRIBUTORS.md` for contributor and release workflows
  - `AGENTS.md` for agent orientation, commands, and maintenance guardrails

### Changed

- Release scripts now run the full `release:check` pipeline before version bumping.
- Release guidance now requires fix commits to land before a separate version-bump commit.
- Kitchen sink now covers 162 combination scenarios and includes demos for filtering, dynamic sources, multi-select, and prompt wrappers.
- `README.md` now stays focused on downstream package users and links to contributor docs.

## [0.1.0] - 2026-02-14

### Added

- Initial public release as a GitHub-installable package.
- Core wrappers: `askYesNo`, `askSecret`, and `selectMenu`.
- Explicit `menuSeparator` export (while keeping `undefined` separator compatibility).
- TypeScript build output in `dist/` with public type exports.
- Vitest test suite for wrapper behavior and menu loop semantics.
- README documentation optimized for quick human and AI consumption.

[Unreleased]: https://github.com/gerukin/simple-menus/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/gerukin/simple-menus/releases/tag/v0.2.0
[0.1.0]: https://github.com/gerukin/simple-menus/releases/tag/v0.1.0
