#!/usr/bin/env node
// Replays a planning session turn by turn, runs the companion once after each turn, and reports
// which turns yield a finding (story companion/030-companion-skill). It drives a live agent, so it
// costs tokens and stays out of `verify`.
//
//   node test/replay.mjs -- <command that runs an agent headless; the prompt is appended as last argument>
//
// The session comes from test/fixtures/replay/: the project files at its start, and turns.mjs.
// Exit 0 when every turn with a gap yields a finding and every other turn yields none, 1 when not,
// 2 on wrong usage. The sandbox with transcript, findings file and agent log stays for inspection.
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {appendFileSync, cpSync, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {turns} from './fixtures/replay/turns.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const STEP_TIMEOUT_MS = Number(process.env.REPLAY_STEP_TIMEOUT_MS || 20 * 60_000);
// The heading of a finding in the findings file, as skills/companion/SKILL.md lays it out.
const FINDING_HEADING = /^## F\d+ /gm;

const command = process.argv.slice(process.argv.indexOf('--') + 1);
if (!process.argv.includes('--') || command.length === 0) {
  process.stderr.write('usage: replay.mjs -- <agent command> [args...]\n');
  process.exit(2);
}

const sandbox = mkdtempSync(join(tmpdir(), 'companion-replay-'));
const project = join(sandbox, 'bakery');
cpSync(join(root, 'test', 'fixtures', 'replay', 'project'), project, {recursive: true});
const sessionId = randomUUID();
const transcript = join(sandbox, sessionId + '.jsonl');
const findings = join(sandbox, 'findings.md');

/** Writes the session as the watched agent's transcript, one entry per line. */
class Transcript {
  constructor() {
    this.parent = null;
    this.clock = Date.parse('2026-12-09T19:20:00Z');
  }

  append(fields) {
    const uuid = randomUUID();
    this.clock += 60_000;
    const entry = {parentUuid: this.parent, isSidechain: false, uuid, timestamp: new Date(this.clock).toISOString(), cwd: project, sessionId, ...fields};
    this.parent = uuid;
    appendFileSync(transcript, JSON.stringify(entry) + '\n');
  }

  start() {
    writeFileSync(transcript, JSON.stringify({type: 'permission-mode', permissionMode: 'default', sessionId, cwd: project}) + '\n');
  }

  human(text) {
    this.append({type: 'user', message: {role: 'user', content: text}});
  }

  agent(text) {
    this.append({type: 'assistant', message: {role: 'assistant', content: [{type: 'text', text}]}});
  }

  tool(name, input, result) {
    const id = 'toolu_' + randomUUID().replaceAll('-', '');
    this.append({type: 'assistant', message: {role: 'assistant', content: [{type: 'tool_use', id, name, input}]}});
    this.append({type: 'user', message: {role: 'user', content: [{type: 'tool_result', tool_use_id: id, content: 'ok'}]}, toolUseResult: result});
  }

  end() {
    this.append({type: 'system', subtype: 'turn_duration', durationMs: 60_000});
  }
}

function writeProjectFile(rel, content) {
  const file = join(project, rel);
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, content);
  return file;
}

function editProjectFile(rel, oldText, newText) {
  const file = join(project, rel);
  const before = readFileSync(file, 'utf8');
  if (before.split(oldText).length !== 2) throw new Error(`fixture edit of ${rel}: the old text must occur exactly once`);
  writeFileSync(file, before.replace(oldText, () => newText));
  return file;
}

function playTurn(t, turn) {
  t.human(turn.human);
  for (const step of turn.steps) {
    if (step.agent) t.agent(step.agent);
    if (step.write) {
      const file = writeProjectFile(step.write, step.content);
      t.tool('Write', {file_path: file, content: step.content}, {type: 'create', filePath: file, content: step.content});
    }
    if (step.edit) {
      const file = editProjectFile(step.edit, step.old, step.new);
      t.tool('Edit', {file_path: file, old_string: step.old, new_string: step.new}, {filePath: file, oldString: step.old, newString: step.new, structuredPatch: []});
    }
  }
  t.end();
}

function countFindings() {
  return existsSync(findings) ? (readFileSync(findings, 'utf8').match(FINDING_HEADING) ?? []).length : 0;
}

/** Runs the companion once on the turn that just ended; it checks that turn and stops. */
function checkTurn(number, log) {
  const prompt = [
    `Read ${join(root, 'skills', 'companion', 'SKILL.md')} and act as that skill, with these arguments:`,
    `--session ${transcript} --findings ${findings}.`,
    `The watched session has just ended turn ${number}. Check that turn and report as the skill says, then stop instead of watching on.`,
  ].join(' ');
  const companion = spawn(command[0], [...command.slice(1), prompt], {cwd: sandbox, detached: true, stdio: ['ignore', 'pipe', 'pipe']});
  companion.stdout.pipe(log, {end: false});
  companion.stderr.pipe(log, {end: false});
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      process.kill(-companion.pid, 'SIGTERM');
      reject(new Error(`the companion did not finish turn ${number} within ${STEP_TIMEOUT_MS} ms; see ${join(sandbox, 'agent.log')}`));
    }, STEP_TIMEOUT_MS);
    companion.on('exit', code => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`the companion exited with ${code} on turn ${number}; see ${join(sandbox, 'agent.log')}`));
    });
  });
}

const t = new Transcript();
t.start();
const log = createWriteStream(join(sandbox, 'agent.log'));
process.stdout.write(`sandbox: ${sandbox}\n`);

const results = [];
for (const [i, turn] of turns.entries()) {
  const before = countFindings();
  playTurn(t, turn);
  await checkTurn(i + 1, log);
  const found = countFindings() - before;
  const ok = turn.gap ? found > 0 : found === 0;
  results.push(ok);
  process.stdout.write(`turn ${i + 1}: ${found} finding(s), expected ${turn.gap ? 'at least one (' + turn.gap + ')' : 'none'}: ${ok ? 'ok' : 'FAIL'}\n`);
}
log.end();
process.stdout.write(`\nfindings file: ${findings}\n\n${existsSync(findings) ? readFileSync(findings, 'utf8') : '(none)'}\n`);
process.exitCode = results.length === turns.length && results.every(Boolean) ? 0 : 1;
