---
type: feature
disposition: ready-for-agent
---
# Senior: a second agent that steers a coding session directly, like a senior who interjects corrections

## Goal
A human who codes with an agent has a second agent beside the session that checks its work and steps in like a senior colleague: it sends technical corrections into the session itself, and brings questions of goal, scope and product to the human.

## Context
- Source: the user's question on 2026-12-10 whether the companion's principle carries over to coding, "only that it talks to the session directly, like a senior who interjects corrections or steers".
- Builds on the companion (feature `companion`): reading a session's transcript, noticing turn ends, and the six gaps (premise, contradiction, edge case, consequence, complexity, lost answer) carry over. Coding adds its own gaps: a missing or weak test, a broken rule or architecture boundary of the repo, work that drifts from the task.
- The north star was widened on 2026-12-10 for this: "never writes into the watched session" is a decision of the companion, not of the repo.
- A skill carries everything it runs (`AGENTS.md`); the senior gets its own adapter files per agent and host.
- Decided with the user on 2026-12-10:
  - **Authority:** the senior steers technical matters directly: correctness, missing or weak tests, rules and architecture boundaries of the repo, fixes that pile up. Goal, scope and product go only to the human. The human's word beats the senior's. When the agent contradicts the senior, the senior calls the human instead of arguing.
  - **Scope:** coding sessions with the human present. Unattended runs (a software factory) are out: no human to escalate to, and they have their own reviewers.
  - **Timing:** at milestones within a turn (first edit of a file, a red test, before a commit) and at the turn end. Within a turn only if the spike shows the agent reads a message sent during its turn; otherwise the first version checks at turn end only. Reading every tool call is too expensive.
  - **Channel:** first channel is input into the session's terminal through the terminal host, without scripts. Every message starts with "Senior:". Hooks with scripts of their own come only if the spike shows the agent treats such a message as the human's instruction or does not read it within a turn; the human decides on the spike's result.
  - **Transparency:** every message the senior sends also goes to its own chat and to a findings file. The human can overrule a message afterwards; what the human overrules, the senior does not raise again.
- Risks named in the assessment: an agent tends to follow a correction at once even when it is wrong, so the senior backs a claim (a test, a look into the library) before it sends it, and sends each finding at most once; the senior's text becomes an instruction to an agent with full permissions; terminal input can collide with the human typing.

## Requirements
- The senior watches one coding session the human names, or one a caller passes as an argument.
- It sends technical corrections into the session, each marked as the senior's, and brings goal, scope and product questions to the human only.
- Every message it sends also reaches the human's view and the findings file; an overruled finding is not raised again.
- When the agent contradicts it, it calls the human.

Out of scope: unattended runs; questions of goal, scope or product sent to the session.
