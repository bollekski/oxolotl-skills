# Session facts: reading a running agent session from outside

Measured facts for the companion: where a session's transcript lies, how a finished turn shows in
it, what a reader needs from it, and how to read only what is new. The adapter files in
`skills/companion/adapters/` carry the part the companion needs at run time.

Measured on 2026-12-10 on Linux x86_64 unless a fact names another date:

- Claude Code 2.1.341 (native install). Live probes in scratch folders, in direct tool mode and in
  Code Mode, plus the six watched trial transcripts (2026-12-09/10, same version, Code Mode on;
  see `docs/trial-2026-12/README.md`).
- Codex CLI 0.175.0 (TUI). The TUI hands the thread to a local app-server daemon, and the daemon
  writes the rollout; the daemon was 0.174.0 and updated itself to 0.175.0 during the
  measurement. `session_meta.cli_version` names the writer's version, not the TUI's.

"Not measured" marks what this spike did not observe; the companion must not rely on it.

## Claude Code

### Where the transcript lies

- One JSONL file per conversation: `~/.claude/projects/<slug>/<sessionId>.jsonl`. `<slug>` is
  the absolute working directory with every character outside `[A-Za-z0-9]` replaced by `-`
  (`/tmp/x/cc-probe` becomes `-tmp-x-cc-probe`).
- The file appears with the first message, not when the process starts.
- Beside it, a folder `<sessionId>/` holds `subagents/agent-<agentId>.jsonl` (with
  `.meta.json`) and `tool-results/*.txt` (tool output too large for the transcript). Subagent
  entries carry `isSidechain: true` and `agentId`; the main transcript holds only the `Agent`
  tool call and its result with `toolUseResult.agentId`.

### Finding the live session for a project folder

- Each running interactive process keeps `~/.claude/sessions/<pid>.json` with `pid`,
  `sessionId`, `cwd`, `status` (`busy`, `idle`, `waiting`), `waitingFor`, `updatedAt`,
  `procStart` and `version`. A clean exit (`/exit`) deletes the file. What a killed process
  leaves behind is not measured: check that `pid` is alive.
- To find the live session: read every `~/.claude/sessions/*.json` whose `cwd` equals the folder
  and whose `pid` is alive; `sessionId` names the transcript. Several matches are several
  sessions in one folder; the reader cannot choose between them on its own.
- Fresh conversation in the same terminal (`/clear`): the same pid file switches `sessionId`
  at once, sets `sessionSince` and moves the old name to `formerNames`. The new transcript is
  created at once and starts with a `derived-from` entry:
  `{"sessions":[{"type":"claude_code_session","id":"<old sessionId>","via":"clear"}]}`. The trial
  shows the same chain in five of six watched files.
- `/resume <id>` in the same terminal switches `sessionId` back, and new turns go to that older
  file.
- The newest modified `.jsonl` in the slug folder is no safe substitute: after `/clear` the old
  file still receives trailing metadata lines in the same second as the new one is created.

### How a turn ends, and how a wait differs

| State | Transcript | pid file |
| --- | --- | --- |
| Turn finished | `assistant` entry with `message.stop_reason: "end_turn"`, then `system` `stop_hook_summary`, then `system` `turn_duration` (`durationMs`, `messageCount`) | `status: "idle"` |
| Turn interrupted (Esc) | `assistant` entry with `stop_reason: null`, then a `user` entry with text `[Request interrupted by user]`; no `turn_duration` | `idle` |
| Permission refused | `tool_result` with `is_error: true` ("The user doesn't want to proceed with this tool use…"), then text `[Request interrupted by user for tool use]`; no `turn_duration` | `idle` |
| Waiting for a permission | last entry is an `assistant` `tool_use` without a matching `tool_result` | `status: "waiting"`, `waitingFor: "permission prompt"` |
| Waiting for an answer to `AskUserQuestion` | direct mode: an open `tool_use` named `AskUserQuestion` with its `input.questions`; Code Mode: only the open `REPL` call, the question sits inside its `input.code` | `waiting`, `waitingFor: "input needed"` |
| Working | anything else after the last human message | `busy` |

- `turn_duration` marks every finished turn. In the trial, all 53 turns of the watched files end
  with `end_turn` followed by `turn_duration`; none was interrupted.
- `/compact` writes no `turn_duration`; it is not a turn (see "Resuming").
- The transcript alone cannot tell a wait from a long-running tool, nor, in Code Mode, a
  permission from a question. `status` and `waitingFor` in the pid file can.

### Entries a reader needs for a turn

Every line is one JSON object. Entries of a conversation carry `uuid`, `parentUuid`, `type`,
`timestamp`, `sessionId` and `cwd`. Many lines are metadata without `uuid` and can be skipped:
`custom-title`, `ai-title`, `agent-name`, `mode`, `permission-mode`, `repl-mode`,
`session-owner`, `last-prompt`, `queue-operation`, `file-history-snapshot`,
`file-history-delta`, `api-request*`, `data-flow-records`, `tools-used`, `cost-state`,
`atis-latch`, `attachment` (hook output, context reminders).

- **Human message**: `type: "user"` whose `message.content` is a string, without `isMeta` and
  without `isCompactSummary`. A slash command reads `<command-name>/stage</command-name>…`; its
  `<local-command-caveat>` sibling carries `isMeta: true`. `user` entries whose content is an
  array of `tool_result` are tool output, not the human.
- **Agent's answer**: `type: "assistant"`. Each content block (`thinking`, `text`, `tool_use`)
  is its own entry; blocks of one API message share `message.id`. The `text` blocks are the
  answer; the last one before `turn_duration` closes the turn.
- **Question and answer**: a `tool_use` named `AskUserQuestion` with
  `input.questions[]` = `{question, header, options[{label, description}], multiSelect}`. The
  `user` entry with its `tool_result` holds `toolUseResult.answers`, keyed by question text;
  several chosen labels are joined by `", "` (trial: `"fail-loud, clean-code"`). A free-text
  answer is not measured.
- **Files written or edited**: `tool_use` named `Write` (`input.file_path`, `input.content`)
  or `Edit` (`file_path`, `old_string`, `new_string`). The result entry's `toolUseResult`
  reads `{type: "create", filePath, content}` for a new file and
  `{filePath, oldString, newString, structuredPatch, originalFile}` for an edit. A refused write
  has an error result instead. A file changed by a shell command shows only as that command. A
  file written by a subagent shows only in the subagent's file.
- **Permission given**: the result entry carries `permissionDecision`, e.g.
  `{decision: "accept", source: "user_temporary", grantScope: "once"}`; `source: "config"`
  means no prompt was shown. The answer to `AskUserQuestion` carries one too.

**Code Mode** (`CLAUDE_CODE_EXPERIMENTAL_CODE_MODE=1`, recorded as `repl-mode` with
`replMode: true`; on in every trial transcript): the model calls one `REPL` tool whose
`input.code` is JavaScript, and every tool the script calls (`Write`, `Edit`,
`AskUserQuestion`, `Read`, `Bash`, …, also through helpers such as `write()`) is recorded as
a pair of entries with `isVirtual: true`: an `assistant` `tool_use` (`stop_reason:
"stop_sequence"`, id prefix `repl_`) and a `user` result with `toolUseResult`. The pairs are
written only when the `REPL` call returns, after its outer `tool_result` in file order, though
their timestamps are earlier. A question or a write inside a running script is therefore not in
the transcript until it is answered or done.

### Resuming after the last entry read

- The file is append-only. Measured with `cmp` against a copy: the earlier bytes and the inode
  stay unchanged across turns, `/compact`, `/resume` and `/rewind`.
- Resume by byte offset. Keep the `uuid` of the last entry read that has one, to check the
  offset still points into the same file. Read only up to the last newline; whether a writer can
  leave a half-written line is not measured.
- `/compact` appends a `system` `compact_boundary` entry (`parentUuid: null`,
  `logicalParentUuid` to the entry before, `compactMetadata.trigger`), then a `user` entry with
  `isCompactSummary: true` and the command's own entries. Earlier entries stay; the offset stays
  valid.
- `/rewind` ("Restore conversation") writes nothing until the next message. That message is
  appended with `parentUuid` pointing at the restored point; the abandoned entries stay in the
  file. A reader that follows file order sees the new turn after the abandoned ones; a human
  message whose `parentUuid` is not the last turn's `turn_duration` marks such a branch.
- `/clear` starts a new file; follow the pid file (see above).

## Codex

### Where the transcript lies

- One JSONL rollout per thread:
  `~/.codex/sessions/YYYY/MM/DD/rollout-<local time of creation>-<threadId>.jsonl`. The file
  appears with the first message of the thread.
- Every line is `{timestamp, ordinal, type, payload}`. `ordinal` counts lines from 0 without gaps.
- The first line is `session_meta`: `id`, `cwd`, `cli_version`, `originator`
  (`codex-tui`), `source` (`cli`; `vscode` when the TUI goes through the daemon; an object
  `{"subagent": …}` for a subagent thread) and `history_mode`.
- An index lies in SQLite: `~/.codex/state_5.sqlite`, table `threads` (`id`, `rollout_path`,
  `cwd`, `source`, `updated_at_ms`, `archived`), and `~/.codex/thread_history_1.sqlite`,
  table `thread_turns` (`status` `inProgress`/`completed`, rollout byte offsets), a projection
  of the rollout. Reading them needs an SQLite client.

### Finding the live session for a project folder

- Nothing maps a running TUI to its thread. `~/.codex/thread-writer-locks/<threadId>.lock` is
  held by the daemon and stays held after the TUI exits; it does not show a live session.
- To find the session: the rollout with the newest change whose `session_meta.cwd` equals the
  folder and whose `source` is no subagent (scan today's and yesterday's date folders), or the
  `threads` row with that `cwd` and the highest `updated_at_ms`. Two Codex sessions in one
  folder cannot be told apart from the files.
- Fresh conversation in the same terminal (`/new`): a new thread id; its rollout appears only
  with the first message, and nothing in it links to the old thread. A reader finds it by
  rescanning for a newer rollout with the same `cwd`.
- `codex resume --last` appends to the existing rollout of that thread.

### How a turn ends, and how a wait differs

| State | Rollout |
| --- | --- |
| Turn finished | `event_msg` `task_complete` with `turn_id`, `last_agent_message`, `duration_ms`; the turn began with `event_msg` `task_started` |
| Turn interrupted (Esc) | `event_msg` `turn_aborted` with `reason: "interrupted"`; the open tool call gets the output `aborted by user after …` |
| Waiting for a permission | nothing marks it: the last item is an open tool call without output and no `task_complete` follows. The approval prompt and the decision are never written |
| Waiting for an answer to a question | an open `response_item` `function_call` named `request_user_input` without `function_call_output` |
| `/compact` | a turn of its own: `task_started`, a `compacted` line, item `ContextCompaction`, `task_complete` with `last_agent_message: null` and no `UserMessage`; not a human turn |

- A permission wait looks like a long-running command. In the measured case, the open call was a
  Code Mode `exec` whose JavaScript asked for `sandbox_permissions: "require_escalated"` with a
  `justification`; an open `apply_patch` call carried no such mark. While waiting,
  `thread_turns.status` stays `inProgress`.
- `request_user_input` exists only in Plan mode (Shift+Tab); the feature
  `default_mode_request_user_input` is off.
- A refused permission: the `CommandExecution` item carries `status: "declined"`, then
  `turn_aborted` follows (measured 2026-12-10, see "Hook events that mark a wait").

### Entries a reader needs for a turn

- **Human message**: `event_msg` `item_completed` with `item.type: "UserMessage"`, text in
  `item.content[].text`. The first `response_item` `message` with `role: "user"` holds the
  injected `AGENTS.md` text, not the human; `role: "developer"` messages are instructions.
- **Agent's answer**: items of type `AgentMessage` (`content[].text`) with `phase`
  `commentary` (between tool calls) or `final_answer`; `task_complete.last_agent_message`
  repeats the final one.
- **Question and answer**: `function_call` `request_user_input` with `arguments` (a JSON
  string) `{questions:[{id, header, question, options[{label, description}]}]}`; the
  `function_call_output` reads `{"answers":{"<id>":{"answers":["Blau"]}}}`.
- **Files written or edited**: item `FileChange` (from `apply_patch`) with
  `changes: {"<absolute path>": {type: "add", content}}`; the type for an edited file is not
  measured. A file changed by a shell command (`sed -i`) shows only as item `CommandExecution`
  with its `command`.
- In Code Mode (`exec`, the default here) the model's tool calls are `custom_tool_call` named
  `exec` with JavaScript `input`; the `CommandExecution` and `FileChange` items carry what
  actually ran.
- Skip `token_count`, `token_usage_record`, `world_state`, `turn_context`,
  `thread_settings_applied`, `reasoning` and `additional_tools`.

### Resuming after the last entry read

- The rollout is append-only across turns, `/compact` and `codex resume` (checked with `cmp`
  and continuous ordinals). Resume by byte offset; the line at the offset must carry the next
  `ordinal`.
- `/compact` appends a `compacted` line with `replacement_history`; nothing is rewritten.
- Backtrack (Esc Esc, then Enter on an earlier message) keeps the old file untouched and starts a
  new segment for the same thread:
  `rollout-<time>-<threadId>_<segmentId>.jsonl`. Its `session_meta` carries
  `history_base: {thread_id, end_ordinal_exclusive, end_byte_offset}`, its ordinals continue
  from `end_ordinal_exclusive` (so ordinals of discarded lines are reused), and
  `threads.rollout_path` moves to the new file. A reader detects it by a newer rollout whose name
  contains the thread id; lines of the old file at or after `end_byte_offset` are discarded
  history.

## Hook events that mark a wait

Measured on 2026-12-10 with Claude Code 2.1.341 (Code Mode on) and Codex CLI 0.175.0 (TUI,
`-a on-request -s read-only`), with a recording hook on every event each agent accepted, in a
scratch project. Each session asked for a permission and got it, asked a question and got an
answer, and asked for a permission and was refused. The recorded events, cut to what a reader
needs, are the fixtures under `test/fixtures/`.

Every hook gets one JSON object on stdin. The measured hooks returned in 0-1 ms of their own time.

### Claude Code

Every event carries `session_id` (the transcript's file name), `transcript_path`, `cwd` and
`hook_event_name`.

| Moment | Event | Carries |
| --- | --- | --- |
| Permission prompt shown | `PermissionRequest` | `tool_name`, `tool_input` (e.g. `file_path`, `content` for `Write`), `permission_suggestions`, `permission_mode` |
| Question to the human (`AskUserQuestion`) | `PermissionRequest` with `tool_name: "AskUserQuestion"` | `tool_input.questions[]` = `{question, header, options[{label, description}], multiSelect}` |
| Either of the two, about 6 s later | `Notification` with `notification_type: "permission_prompt"` | `message` ("Claude needs your permission"); no tool |
| Turn finished | `Stop` | `last_assistant_message`, `stop_hook_active` |
| Permission refused | nothing of its own: `PostToolUse` of the outer `REPL` call, no `Stop`, no `PermissionDenied` | |
| `/exit` | `SessionEnd` | `reason` |

- In Code Mode, `PreToolUse` and `PermissionRequest` fire for the tool a script calls (`Write`,
  `AskUserQuestion`), at the moment it is called, though the transcript gets these calls only when
  the script returns.
- A question fires `PermissionRequest`, not `Elicitation`; `Notification` names it a permission
  prompt too. Only `tool_name` tells a question from a permission.
- Direct tool mode (Code Mode off) and auto mode are not measured.

### Codex

Every event carries `session_id` (the thread id, also `session_meta.id` of the rollout),
`transcript_path` (the rollout), `cwd`, `hook_event_name`, `model` and `permission_mode`; events
inside a turn also carry `turn_id`.

| Moment | Event | Carries |
| --- | --- | --- |
| Approval prompt shown | `PermissionRequest` | `tool_name` (`Bash`), `tool_input` = `{command, description}`; `description` is the model's justification |
| Question to the human (`request_user_input`, Plan mode) | `PreToolUse` with `tool_name: "request_user_input"`; no `PermissionRequest` | `tool_input.questions[]` = `{id, header, question, options[{label, description}]}` |
| Turn finished | `Stop` | `last_assistant_message` (`null` after a question turn), `stop_hook_active` |
| Permission refused (Esc) | `Interrupt` | no reason; the rollout gets a `CommandExecution` item with `status: "declined"`, then `turn_aborted` |
| `/quit` | `SessionEnd` | `reason: "other"` |

- Of 12 registered event names (the ones above plus `PostToolUse`, `UserPromptSubmit`,
  `SessionStart`, `Notification`, `SubagentStop`, `PreCompact`, `PostCompact`), Codex listed 11
  hooks for review; which name it dropped is not measured.
- New or changed hooks do not run until the human trusts them: at the next start Codex shows
  "Hooks need review" with "Trust all and continue" and "Continue without trusting (hooks won't
  run)". A reader of the session cannot see that choice.
- A project's `.codex/hooks.json` is read once the folder is trusted.

## Runtime a reader can rely on

**A reader can rely on a POSIX shell with the standard Unix tools (`sh`, `tail`,
`grep`, `sed`, `awk`, `wc`, `sleep`) and nothing more.**

- Both agents need that shell themselves: Claude Code runs its shell tool through it, and Codex
  ran every measured command as `/bin/bash -lc …`.
- Claude Code's native install is one binary without Node.js, and it does not run scripts as a
  JavaScript runtime (`BUN_BE_BUN=1` does not work). Node.js is there only when the agent was
  installed through npm.
- Codex's npm package is a Node.js launcher around a Rust binary; other installs ship the binary
  alone.
- Neither agent needs Python, `jq` or `sqlite3`, so none of them is guaranteed (Python 3 was
  present on this machine from the OS, not from an agent). The SQLite indexes of Codex are
  therefore optional; the rollout files suffice.
- Every transcript line is a complete, compact JSON object on one line with stable key spelling,
  so a line filter on markers such as `"subtype":"turn_duration"` or `"type":"task_complete"`
  finds turn ends; `awk` can decode the few string fields a turn needs.
- Windows is not measured.

**Decision (user, 2026-12-10): the companion runs no script of its own.** A Node.js watch script
with hooks was built first and removed the same day (story `companion/020-watch-script`). The
companion uses the shell tools above and the CLI of its terminal host.
