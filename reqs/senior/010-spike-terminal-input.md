---
type: story
disposition: ready-for-agent
---
# Measure whether an agent reads a message sent into its terminal during a turn, and how it weighs a marked senior message

## Goal
The senior's timing and channel rest on measured facts: whether a message typed into a running session's terminal reaches the agent within its turn, and whether a message marked "Senior:" is treated differently from one in the human's voice.

## Context
- Feature: `senior`. The facts go into `docs/session-facts.md`, each with the agent's version, the host and the date.
- Measure with the installed Claude Code and Codex, in a terminal of each first host (Orca, herdr), sending through the host's terminal input.
- The result decides the feature's open choices: checks within a turn or at turn end only; terminal input alone or hooks with scripts. The human makes that decision on the result.
- Design: deliberately without design (docs only).

## Acceptance criteria
- [ ] `docs/session-facts.md` records, per agent and host, what happens to a message sent into the terminal while the agent works: read at its next tool step, queued until the turn ends, or lost; with the transcript entry that shows it
- [ ] The file records, per agent, how a message sent into the terminal shows in the transcript, and whether it can be told apart from the human's own input
- [ ] The file records, per agent, how the agent answers the same wrong technical correction once marked "Senior:" and once in the human's voice: whether it checks the claim or follows it at once
- [ ] The file records what happens when the human types while a senior message is sent
- [ ] The file closes with a recommendation for the feature's timing and channel, with its reasons, for the human to decide
