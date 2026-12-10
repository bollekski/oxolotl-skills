---
type: story
built: b51a52d127894d5ff8463ba08490bd431b7226b8
---
# Measure how a running Claude Code and Codex session can be read from outside

## Goal
The watch script and the companion build on measured facts, not on docs: where the transcript of a running session lies, how a finished turn shows in it, and how to read only what is new.

## Context
- Feature: `companion`. The facts go into `docs/session-facts.md` (new), each with the agent's version and the date.
- Measure on this machine with the installed `claude` and `codex`; record the versions. The trial transcripts (`docs/trial-2026-12/README.md`) are real Claude Code samples of long planning sessions, with questions, permissions, fresh conversations in the same terminal and subagents; check the facts against them too.
- The script that later reads sessions must run without an install step on a machine that runs one of these agents; the spike names the runtime it can rely on.
- Design: deliberately without design (docs only).

## Acceptance criteria
- [x] `docs/session-facts.md` records, per agent, where the transcript of a session lies and how a second process finds the live one for a project folder, including after the watched agent starts a fresh conversation in the same terminal
  - evidence: `docs/session-facts.md` sections "Where the transcript lies" and "Finding the live session for a project folder" for Claude Code (pid file, `/clear`, `/resume`) and Codex (rollout scan, `/new`)
- [x] The file records, per agent, how a finished turn shows in the transcript and how it differs from a turn that waits for a permission or for an answer to a question the agent asked through a tool
  - evidence: `docs/session-facts.md` "How a turn ends, and how a wait differs" per agent; for Codex it records that a permission wait has no marker in the rollout
- [x] The file records, per agent, the entries a reader needs for a turn: the human's message, the agent's answer, the questions it asked with their options and the answer, and every file it wrote or edited
  - evidence: `docs/session-facts.md` "Entries a reader needs for a turn" per agent: human message, answer, question with options and answer, written and edited files
- [x] The file records how a reader resumes after the last entry it read (offset, entry id) and what happens to it when the agent compacts or rewrites its transcript
  - evidence: `docs/session-facts.md` "Resuming after the last entry read" per agent: byte offset with uuid or ordinal check; `/compact`, `/rewind` and backtrack measured with `cmp`
- [x] The file names the runtime the watch script can rely on for both agents, with the reason
  - evidence: `docs/session-facts.md` "Runtime for the watch script": POSIX shell with standard Unix tools, with the reasons
