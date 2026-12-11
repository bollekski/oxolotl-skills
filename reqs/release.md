---
type: story
blocked_by: [companion/030-companion-skill]
---
# Make oxolotl-skills public without personal data

## Goal
The repo goes public with the companion, and neither its files nor its Git history carry personal data of the maintainer.

## Context
- Decided with the user on 2026-12-10: the repo starts private on GitHub, MIT, and goes public later.
- The original trial protocol contained local identifiers and references to private setup. Raw transcripts stay outside Git.
- Scrubbing the current files leaves the data in history: rewrite the history or publish a fresh one.
- Going public is visible to everyone and cannot be taken back: the user switches the visibility, or confirms it first.
- Design: deliberately without design (no UI).

## Acceptance criteria
- [x] No tracked file names the maintainer, their e-mail, home paths, tokens or their private harness (skills, rules, style files); `docs/trial-2026-12/` keeps its findings with neutral wording
  - evidence: Tracked-file scan and review of the trial protocol found no maintainer names, private paths, credentials or private configuration identifiers; the public GitHub handle appears in installation and copyright attribution.
- [x] Every fixture under `test/` passes the same check
  - evidence: The fixture scan found only placeholder home paths and fictional project material; no maintainer names, contact details, credentials or private setup identifiers.
- [x] The Git history that goes public carries none of it either; a search over every commit shows it
  - evidence: The public main branch has one parentless commit, c0372aa38ca6e72f24e3f8308de2ff8b2fd41227. The audit scanned all 40 tracked files, the commit message and author/committer metadata. The previous history remains in the private repository.
- [x] `README.md` says how to install each released skill in one step for Claude Code and for Codex, and GitHub detects the MIT license
  - evidence: README Install documents one command covering both agents; GitHub reports licenseInfo.key=mit for the unchanged root LICENSE.
- [x] After the user's confirmation the repo is public on GitHub
  - evidence: The user explicitly authorized publication and overrode the outstanding companion live and replay checks on 2026-12-10. GitHub reports public visibility; anonymous Git access returns the audited root commit.
