---
type: story
blocked_by: [senior/010-spike-terminal-input]
disposition: ready-for-agent
---
# The senior checks a coding session and steers it directly

## Goal
A human starts the senior beside a coding session with one sentence; the senior sends marked technical corrections into the session, brings goal, scope and product questions to the human, and shows the human every message it sent.

## Context
- Feature: `senior`; authority, scope, timing, channel and transparency are decided there.
- The timing and channel follow the human's decision on the spike's result (`docs/session-facts.md`).
- Reuse the companion's reading of sessions and its gaps; the skill carries its own copy of what it needs.
- Design: deliberately without design (no UI).

## Acceptance criteria
- [ ] Started beside a live coding session of each first agent, the senior notices a turn end (and a milestone within a turn, if the human chose that) without the human prompting it
- [ ] Given a turn with a technical flaw (a change without a test, a broken rule of the repo), the senior sends one message marked "Senior:" into the session, after checking the claim; the same finding is not sent twice
- [ ] Given a turn that changes the goal or scope of the task, the senior tells the human and sends nothing into the session
- [ ] When the agent rejects a correction, the senior calls the human instead of answering the agent
- [ ] Every sent message appears in the senior's chat and in the findings file; a finding the human overrules is not raised again
- [ ] The senior refuses to watch a session that is a companion or senior itself, and says so
- [ ] `README.md` says how to install the skill in one step for Claude Code and for Codex
