---
type: story
blocked_by: [companion/010-spike-session-reading]
built: 67abee41394477b5bf70468ffd285c893c429998
---
# A watch script waits for the next turn of a session and prints it

## Goal
The companion learns of each finished turn of the watched session by itself and gets that turn as plain text, without the human telling it.

## Context
- Feature: `companion`. Facts: `docs/session-facts.md` (story `companion/010-spike-session-reading`).
- The script lives in `skills/companion/scripts/` with one adapter per agent; the agent's name appears only in its adapter.
- The companion runs the script as one blocking shell call per turn, so its wait costs no tokens.
- Fixtures: cut Claude Code turns from the trial transcripts (`docs/trial-2026-12/README.md`, with its rule on personal data); record a short Codex session for its adapter.
- Runtime: Node.js 22 or newer (`docs/session-facts.md`, "Runtime for the watch script").
- Telling a wait for a permission or an answer from a finished turn is story `companion/025-wait-signal-hooks`; this script reports finished turns.
- Design: deliberately without design (no UI).
- Removed on 2026-12-10, decided with the user: the watch script, its adapters and its tests are gone. Two companions that watched each other each blocked in a watch call waiting for the other's turn end, and deadlocked. The companion now finds its own way to notice turn ends (story `companion/030-companion-skill`), and the measured facts it needs ship as adapter files in `skills/companion/adapters/`.

## Acceptance criteria
- [x] Given a session (its transcript or a project folder and an agent), the script blocks until the session ends its next turn and prints that turn as plain text: the human's message, the agent's answer, questions with options and the answer, and the files written or edited
  - evidence: `skills/companion/scripts/watch.mjs` (`--transcript` / `--project` with `--agent`); `test/watch.test.mjs` 'blocks until the turn ends…' (both agents) and `test/adapters.test.mjs`; live check 2026-12-10 against running Claude Code 2.1.341 and Codex 0.175.0 sessions
- [x] The script prints the position it read up to; started with that position, it prints only later turns
  - evidence: `test/watch.test.mjs` 'started with the printed position, prints each later turn and no note again' (both agents)
- [x] When the watched session starts a fresh conversation, the script follows it to the new transcript and says so
  - evidence: `test/watch.test.mjs` 'follows a Claude Code session to its fresh conversation…' and 'follows a Codex session to a newer rollout…'; live `/clear` in Claude Code printed the `followed:` line
- [x] It exits with a distinct code and a message naming the cause when the session is gone or its transcript cannot be read
  - evidence: Exit 3 session gone, 4 transcript unreadable, 2 usage, 5 several sessions; `test/watch.test.mjs` 'exits with 3…', 'exits with 4…', 'exits with 2…'
- [x] Tests under `test/` replay recorded transcripts of both agents through the script
  - evidence: `test/watch.test.mjs` replays `test/fixtures/claude-code/session.jsonl` and `test/fixtures/codex/session.jsonl`; fixtures are freshly recorded probe sessions, not cut from the trial transcripts, so no personal datum enters them (`test/fixtures/README.md`)
