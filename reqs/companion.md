---
type: feature
disposition: ready-for-agent
---
# Companion: a second agent that watches a planning session and tells the human what does not fit

## Goal
A human who plans or decides with an agent (requirements, architecture, setup) has a second agent at their side. It reads every turn of the watched session, checks it, and speaks only when something does not fit: to the human, with the finding and a suggested answer the human can pass on.

## Context
- Origin: a two-day trial (2026-12-09/10) in which a human drove a planning agent through a project's setup and its decisions while a second agent, the watcher, read each turn and recorded findings. The watcher found many gaps the human had let through, most often late in the day: unconfirmed premises, contradictions with earlier decisions, an answer of the human that never reached a record, complexity growing by patching, consequences left unsaid. The human rated the watcher as one of the most valuable parts of the trial.
- Trial records: `docs/trial-2026-12/` (the watcher's protocol with every finding and the human's verdicts, the raw material, and where the raw transcripts of the watched sessions and of the watcher lie locally).
- What the watcher checked, and the procedure that worked, are the base of this feature:
  - After each turn of the watched session: read the session's record (screens collapse tool calls and file writes), not only the screen.
  - Check every answer critically: premises against the source material and the records; contradictions with earlier answers and records; edge cases; unnamed consequences; growing complexity; answers of the human that reach no record.
  - Rate each finding (critical, high, medium, low) and calibrate on the human's verdicts: what the human waves off as a formality is not raised again, what the human rates higher (process load, contradictions) is raised earlier.
  - Suggest the next answer the way a real, tired human would write it; a bare "ok" is the realistic case.
- Decided with the user on 2026-12-10:
  - The companion is a skill of its own in this repo and runs without oxolotl.
  - It checks by itself when the watched session ends a turn; the human does not have to tell it.
  - It reads the watched session's transcript and the files the session writes, through one adapter per agent; first adapters: Claude Code and Codex.
  - It notices turn ends on its own, by the cheapest way its environment offers (the terminal host's wait, a background event stream, a polling shell call); the skill carries no watch script and installs no hooks. One adapter per host joins the adapters per agent; first hosts: Orca and herdr. A blocking watch script was built first and removed the same day, because two companions watching each other deadlocked.
  - Findings go to the companion's chat and to a findings file, so open points survive a fresh session. A caller can name the file.
  - It speaks only to the human and never types into the watched session.
  - First scope: planning and decision sessions. Build runs with their own reviewers are out.
  - It needs a strong model, because it catches the mistakes of a strong model; whoever offers it says what it costs.

## Requirements
- The companion watches one session the human names, or the one a caller passes as an argument.
- After each turn of the watched session it reports only findings; a turn without a finding stays silent.
- Each finding names its source (turn, file, earlier answer), its consequence, its rating and a suggested answer.
- The findings file holds every finding with the human's verdict once given; the companion reads it at start and calibrates on it.

Out of scope: writing into the watched session; watching build runs; reading terminals of a host (a later adapter).
