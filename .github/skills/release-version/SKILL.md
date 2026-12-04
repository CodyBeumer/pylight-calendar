---
name: release-version
description: "Prepare a release, bump the package version, and create or push a Git tag for pylight-calendar. Use when asked to cut a release, increment a version, or tag a release."
argument-hint: "Version or bump type: patch, minor, major, or 1.2.3"
---

# Release Version

Prepare stable Linux AppImage releases for this repository. Pushing a matching `v` tag triggers `.github/workflows/release.yml`, which publishes a GitHub Release and update metadata.

## Procedure

1. Read `package.json`, `.github/workflows/release.yml`, and the Linux Releases section of `README.md`. Inspect `git status --short`, the current branch, and local and remote tags. Preserve unrelated work and never overwrite an existing tag.
2. Determine the requested stable version or patch, minor, or major bump from `package.json`. Ask if the target is unclear. The release workflow accepts only `major.minor.patch` versions. A new release must be newer than existing releases; an unchanged version is acceptable only for its first release. Stop if the target tag already exists locally or remotely.
3. If a bump is needed, update only the `version` field in `package.json`, preserving other changes. Inspect the lockfile and update it only if its version metadata requires it. Do not use a command that silently creates a commit or tag.
4. Run relevant checks, including `pnpm typecheck` and `pnpm exec vitest run`, when available. Inspect scripts before running commands that may overwrite generated files. Report failures and do not tag a failing release without the user's direction.
5. Summarize the version, changes, checks, worktree state, target commit, and tag. Do not commit unless the user explicitly requests a commit; do not include unrelated changes. Before tagging, ensure the commit being tagged contains the intended version and release workflow, and that it is available on the intended remote branch. Stop and explain any blocker.
6. Create the local `v<version>` tag only when the user has asked for tagging. Push the commit and tag only with explicit authorization; pushing the tag publishes a release. Do not force-push, move, or delete tags. If publication was not authorized, provide the exact next steps instead.
7. After an authorized tag push, check the GitHub Actions run and release assets when access is available. Report the result and any checks that could not be completed. For an update test, run the older AppImage on Linux and check for the new version from Settings.
