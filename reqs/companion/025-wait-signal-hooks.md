---
type: story
blocked_by: [companion/020-watch-script]
built: 67abee41394477b5bf70468ffd285c893c429998
---
# Hooks tell the watch script when the watched session waits for the human

## Goal
The watch script tells a finished turn from a turn that waits for a permission or for an answer to a question, in every agent, also where the transcript does not show the wait.

## Context
- Feature: `companion`. Facts: `docs/session-facts.md`. Codex writes no permission wait into its rollout; it looks like a long-running command. In Claude Code's Code Mode a question reaches the transcript only once it is answered, and only the session's status file tells the waits apart.
- Idea (user, 2026-12-10): the hooks of each agent report the state. If hooks also report the end of a turn reliably, both agents may take this one path instead of reading turn ends from the transcript; the measurement decides. If an agent's hooks fall short, the fallback is a client skill in the watched session.
- Measure first, on the installed agents: which hook events each agent offers for a finished turn, a permission request and a question to the human, and what each event carries (session id, tool, question).
- A hook only records: it appends the state to a file the watch script reads, returns at once and decides nothing. The companion never writes into the watched session.
- The skill's one-step install sets up the hooks; one adapter per agent, the agent's name only in its adapter.
- Runtime: Node.js 22 or newer (`docs/session-facts.md`, "Runtime for the watch script").
- Design: deliberately without design (no UI).
- Removed on 2026-12-10, decided with the user: the hooks, their installer and their tests are gone; the hook facts stay in `docs/session-facts.md`. Two companions that watched each other each blocked in a watch call waiting for the other's turn end, and deadlocked. The companion now finds its own way to notice turn ends (story `companion/030-companion-skill`), and the measured facts it needs ship as adapter files in `skills/companion/adapters/`.

## Acceptance criteria
- [x] `docs/session-facts.md` records, per agent, the hook events for a finished turn, a permission request and a question to the human, with what they carry, the agent's version and the date
  - evidence: `docs/session-facts.md`, section 'Hook events that mark a wait' (Claude Code 2.1.341, Codex CLI 0.175.0, 2026-12-10)
- [x] With the hooks installed, the watch script reports a turn that stops for a permission as waiting for a permission and a turn that stops for a question as waiting for an answer, in both agents
  - evidence: `test/wait-signals.test.mjs` 'with the hooks installed' (four cases, both agents); live check 2026-12-10 in both agents with project-level hooks
- [x] A hook returns at once, answers no permission and leaves the watched session's behavior unchanged
  - evidence: `skills/companion/scripts/companion-hook.mjs` prints nothing and exits 0; `test/wait-signals.test.mjs` 'returns at once with no output and exit 0 for every recorded event of both agents' and 'stays silent with exit 0…'
- [x] Without the hooks, the watch script still reports finished turns and says once that it cannot tell a wait from a long-running step
  - evidence: `test/watch.test.mjs` 'blocks until the turn ends, then prints it and says once…' and 'started with the printed position… no note again' (both agents)
- [x] Tests under `test/` replay recorded hook events of both agents through the watch script
  - evidence: `test/wait-signals.test.mjs` replays `test/fixtures/*/hooks.jsonl` through `companion-hook.mjs` and `watch.mjs`
