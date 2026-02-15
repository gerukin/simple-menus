---
name: commit-messages
description: "Compose or edit git commit messages that follow this repo's commit guidelines. Use when asked to write commit messages, suggest subjects/bodies, or create commits."
---
# Commit Messages

Use these rules when composing commit messages.

## Rules
- Use English and the imperative mood.
- Format the subject as `{keyword}: {imperative verb} {rest of short title}`.
- Keep the subject focused on one kind of change; if mixed, pick the primary keyword.
- Keep lines as short as possible.
- Optionally add a blank line and a brief body for extra context when needed.
- For the first commit in a repo, use `Initial commit`.

## Keywords
- `chore` tooling, CI, lib updates, or repo admin
- `feat` new features for users, or behavior changes
- `docs` documentation creation or changes
- `fix` bug fixes
- `style` cosmetic code-only changes (no behavior impact)
- `refactor` refactoring with no behavior change
- `test` testing-specific changes

## Example
```
feat: add GET users endpoint

`GET /users` lists all users (no options or filters yet)
```
