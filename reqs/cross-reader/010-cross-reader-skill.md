---
type: story
built: df653f6ec5d639cac2080fc2350c33e000bea0c2
---
# The cross-reader checks one proposal and returns its objections

## Goal
A planning agent hands the cross-reader a proposal before showing it, and gets back the objections, so the human sees both at once.

## Context
- Feature: `cross-reader`; what it checks and when it runs are decided there.
- One adapter per agent says how that agent starts a second agent on another model; first adapters: Claude Code and Codex.
- Test material: the trial's protocol (`docs/trial-2026-12/`) holds proposals with the gaps the watcher found, usable as fixtures.
- Design: deliberately without design (no UI).

## Acceptance criteria
- [x] Given a proposal with a premise no record supports, the cross-reader returns an objection naming the premise and that it has no source
  - evidence: Live run `node test/cross-read.mjs --case premise` (planning agent haiku, reader gpt-6-luna / gpt-5.6-luna via Codex) returns `## Objection 1: premise` on the shop tablet with Source `no source`, then what it searched; passed in the last 3 runs with the final reader.md (gpt-5.6-luna, gpt-6-luna, claude-opus-5-5).
- [x] Given a proposal that contradicts an earlier decision in the records, it returns an objection naming both places
  - evidence: Live run `--case contradiction` returns `## Objection 1: contradiction` naming the proposal's first paragraph and `docs/adr/0002-deployables.md`, section Entscheidung ("Eine gehostete Web-App ist das einzige Deployable"); passed in all 5 runs (gpt-5.6-luna, gpt-6-luna, haiku).
- [x] Given a fix that adds a new concept where a simpler cut solves the problem, it returns an objection naming the simpler cut
  - evidence: Live run `--case complexity` (the trial's three-tier staff login fix) returns `## Objection: complexity` with a `Simpler cut:` line built on the registered shop device; passed with gpt-6-luna and gpt-5.6-luna in one run each, missed in one gpt-5.6-luna run (small reader models only, per the user).
- [ ] Given a proposal without gaps, it returns no objection
- [x] The result names the model it ran on, and says so when it ran on the caller's model
  - evidence: SKILL.md step 3 fixes the line `Model: <id> (another model than the caller's)` or `(the caller's model: <why>)`; checked by test/cross-reader.test.mjs. Live: `Model: gpt-6-luna (another model than the caller's)` and, with caller and reader on haiku, `Model: claude-haiku-5-5 (the caller's model: the caller named haiku, which is this agent's own model; ...)`.
- [x] The skill text tells a planning agent when to call it (decisions that are expensive to reverse) and to show proposal and objections together
  - evidence: skills/cross-reader/SKILL.md, "When to call it": every proposal on a decision that is expensive to reverse (stack, hosting, integrations, data model, architecture cuts) and every fix to one; step 4 "Show the human the proposal and the objections together, in one message". Checked by test/cross-reader.test.mjs.
- [x] `README.md` says how to install the skill in one step for Claude Code and for Codex
  - evidence: README.md Install: `npx skills add bollekski/oxolotl-skills --skill cross-reader -g -a claude-code -a codex`; checked by test/cross-reader.test.mjs.
