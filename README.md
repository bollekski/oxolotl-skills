# oxolotl-skills

Agent skills for people who work with AI coding agents. Each skill runs on its own;
[oxolotl](https://github.com/bollekski/oxolotl) ships them too.

## Skills

- **companion**: a second agent beside your planning session. It reads every turn of the session
  it watches, checks it against the conversation, the files and your project's records, and
  speaks only when something does not fit: with the finding and a suggested answer you can pass
  on. It never writes into the watched session.

## Install

One command installs the companion for Claude Code and Codex, through the
[skills CLI](https://skills.sh):

```bash
npx skills add bollekski/oxolotl-skills --skill companion -g -a claude-code -a codex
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

## License

MIT, see [LICENSE](LICENSE).
