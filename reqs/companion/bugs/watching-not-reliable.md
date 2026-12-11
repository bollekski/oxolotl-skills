---
type: bug
---
# Watching does not work reliably yet

## Context
- Watching missed completed turns in Claude Code and incurred frequent polling calls in Codex.
- Claude Code's `Monitor` expires after at most 30 minutes and must be re-armed. After
  `/clear`, the existing monitor kept running until it was stopped. Later turns went unseen.
- On startup, the companion used the current turn-end count as its baseline and missed the turn
  that had just finished. It first waited with a blocking shell poll and stayed silent until asked.
- The Codex companion polled about every 24 seconds with a fresh shell call, making 94 calls
  before the user stopped it. Each call required a model round trip.
