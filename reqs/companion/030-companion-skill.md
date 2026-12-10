---
type: story
blocked_by: [companion/010-spike-session-reading]
---
# The companion checks each turn and tells the human what does not fit

## Goal
A human starts the companion beside a planning session with one sentence and gets a message only when a turn holds something that does not fit, with a suggested answer.

## Context
- Feature: `companion`; the checks, ratings and calibration are listed there.
- Decided with the user on 2026-12-10, after the watch script deadlocked two companions that watched each other: the skill carries no script. It tells the companion to notice turn ends on its own and to choose the cheapest way its environment offers (a background event stream of its agent, the terminal host's wait for an idle terminal, a polling shell call). The trial's watcher did exactly that with its terminal host's CLI. One adapter file per agent and per host in `skills/companion/adapters/` carries the measured facts (`docs/session-facts.md`), so the companion does not rediscover them each time.
- The companion never waits on a session that is a companion itself or waits on it.
- Arguments a caller such as oxolotl passes: the session to watch and the findings file. Without them the companion asks the human which session to watch and uses a default file in the watched project.
- The replay takes real gaps of the trial where the protocol pins them to a turn, e.g. the five login concepts for two people (row 21:17, complexity by patching), the user's answer on who runs the app that reached no record (22:29 to 22:31), and Node running TypeScript without a build step while JSX templates were chosen (22:42, contradiction with an earlier answer). The watcher's transcripts show how each was found and worded.
- Design: deliberately without design (no UI).

## Acceptance criteria
- [ ] `skills/companion/SKILL.md` has the companion notice each turn end of the watched session without the human prompting it, check the turn as the feature lists, and message the human only with a finding
- [ ] Started beside a live session of each first agent in a terminal of each first host, the companion notices a finished turn on its own and its waits put no screen content into its context
- [ ] The companion refuses to watch a session that is a companion itself, and says so
- [ ] Each finding names its source, its consequence, its rating and a suggested answer for the human to pass on
- [ ] The companion appends each finding to the findings file and records the human's verdict on it; at start it reads the file and raises nothing the human has waved off
- [ ] The skill documents its arguments (session, findings file) so a caller can start it without a question to the human
- [ ] A replay of a recorded planning session with three planted gaps (an unconfirmed premise, a contradiction with an earlier answer, an answer of the human that reaches no record) yields a finding for each, and a turn without a gap yields none
- [ ] `README.md` says how to install the skill in one step for Claude Code and for Codex
