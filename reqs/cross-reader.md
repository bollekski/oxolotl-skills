---
type: feature
disposition: ready-for-agent
first_delivered: true
---
# Cross-reader: a second agent checks a proposal before the human sees it

## Goal
A human who decides with a planning agent gets proposals for decisions that are expensive to reverse already checked by a second agent: the planning agent shows the proposal and the cross-reader's objections together. The human needs no second session and passes nothing on.

## Context
- Source: decided with the user on 2026-12-11 as an alternative to the companion (feature `companion`), for humans who want the check cheaper and simpler: the companion reads every turn and speaks to the human, who relays its findings; the cross-reader runs only before decisions that are expensive to reverse and reports to the planning agent that called it.
- The trial behind the companion (`docs/trial-2026-12/`) shows why a second agent is needed: in its architecture stage the planning agent's errors were found almost only by someone else, the human or the watcher, and most fixes brought a new concept.
- What the cross-reader checks, decided with the user on 2026-12-11: every premise has a source or is marked open; nothing contradicts a record or an earlier answer; the consequence for the human and the edge case that breaks the proposal are named; the proposal is weighed against the simplest option that meets the project's goal at its size and risk, at every correction too: when a fix brings a new concept, look first for a cut that solves the problem without it.
- Decisions that are expensive to reverse: stack, hosting, integrations, data model, architecture cuts. A detail one story can change is not one.
- It should run on another model than the planning agent where the agent allows it, and on a strong model; whoever offers it says what it costs.
- The skill runs without oxolotl; a caller drives it only through its documented arguments.

## Requirements
- A planning agent calls the cross-reader with a proposal and the records to check it against (source material, earlier decisions, the project's goal), or the cross-reader finds them in the project.
- It returns objections only: each names the gap, its source and its consequence. A proposal without gaps returns nothing to show.
- The planning agent shows the human the proposal and the objections together, or the revised proposal and what changed.
- It names which model it ran on, and says so when it could not use another model than the caller.

Out of scope: watching a whole session (the companion); writing into records; deciding for the human.
