# oxolotl-skills

Agent skills for people who work with AI coding agents. Each skill runs on its own;
[oxolotl](https://github.com/bollekski/oxolotl) ships them too.

## Skills

- **companion**: a second agent beside your planning session. It reads every turn of the session
  it watches, checks it against the conversation, the files and your project's records, and
  speaks only when something does not fit: with the finding and a suggested answer you can pass
  on. It never writes into the watched session.
- **cross-reader**: a second agent on another model checks your planning agent's proposal before
  you see it. Your planning agent calls it before a decision that is expensive to reverse (stack,
  hosting, integrations, data model, an architecture cut) and shows you the proposal and the
  objections together. No second session, nothing to pass on.

## Install

One command installs a skill for Claude Code and Codex, through the
[skills CLI](https://skills.sh):

```bash
npx skills add bollekski/oxolotl-skills --skill companion -g -a claude-code -a codex
npx skills add bollekski/oxolotl-skills --skill cross-reader -g -a claude-code -a codex
```

Drop `-a claude-code` or `-a codex` to install for one agent only.

## Use the companion

Start it in a second agent session, beside the session you plan in, and say which session to
watch, for example:

- Claude Code: `/companion the Codex session in the terminal next to this one`
- Codex: `$companion the Claude Code session in ~/projects/shop`

Without a hint it asks which session to watch. It finds the session's transcript and the cheapest
way to notice each turn end on its own: the wait of the terminal host that runs both sessions, a
background event stream, or polling the transcript. `--findings <file>` names the findings file
(default `.companion/findings.md` in the watched project); the arguments are documented in
`skills/companion/SKILL.md`.

The companion catches the mistakes of a strong model, so run it on a strong model too: it reads
every turn of the watched session, which costs about as many tokens as the session itself.

## Use the cross-reader

Your planning agent calls it on its own before it shows you a proposal for a decision that is
expensive to reverse. You can also ask for it: "cross-read this before you show it to me", or
`/cross-reader` in Claude Code and `$cross-reader` in Codex. It starts a reader on another
model: from Claude Code it prefers Codex when installed, else another Claude model; from Codex
another OpenAI model, or Claude Code once you allow it outside the sandbox. The result names the
model it ran on, and says so when it ran on your planning agent's own model. Its arguments
(`--proposal`, `--records`, `--model`) are documented in `skills/cross-reader/SKILL.md`.

Each check costs about as many tokens as reading the proposal and the records it touches, on the
reader's model.

`node test/cross-read.mjs -- <agent command>` runs the skill live on four proposals from a
recorded planning session; `--reader-model <model>` picks a cheap model for a test run.

## License

MIT, see [LICENSE](LICENSE).
