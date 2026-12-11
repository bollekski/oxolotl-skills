#!/usr/bin/env node
// Runs the cross-reader skill once per proposal in test/fixtures/cross-read/ and checks its
// result (story cross-reader/010-cross-reader-skill). It drives live agents, so it costs tokens and
// stays out of `verify`.
//
//   node test/cross-read.mjs [--case <name>] [--reader-model <model>] -- <command that runs an agent headless; the prompt is appended as last argument>
//
// `--reader-model` passes the skill's `--model`, e.g. a small model for a cheap test run.
// The agent acts as the planning agent: it calls the skill, which starts the reader on another
// model. Exit 0 when every result passes, 1 when one does not, 2 on wrong usage. The sandbox with
// each project, proposal, result and agent log stays for inspection.
import {spawn} from 'node:child_process';
import {cpSync, createWriteStream, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {cases} from './fixtures/cross-read/cases.mjs';
import {turns} from './fixtures/replay/turns.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const STEP_TIMEOUT_MS = Number(process.env.CROSS_READ_TIMEOUT_MS || 20 * 60_000);
// The result's first line, as step 3 of skills/cross-reader/SKILL.md lays it out.
const MODEL_LINE = /^Model: \S+ \((another model than the caller's|the caller's model: .+)\)$/;
const GAPS = ['premise', 'contradiction', 'edge case', 'consequence', 'complexity'];

const separator = process.argv.indexOf('--');
const command = separator < 0 ? [] : process.argv.slice(separator + 1);
const options = parseOptions(separator < 0 ? process.argv.slice(2) : process.argv.slice(2, separator));
if (command.length === 0 || !options || (options.case && !cases.some(c => c.name === options.case))) {
  process.stderr.write(`usage: cross-read.mjs [--case <${cases.map(c => c.name).join('|')}>] [--reader-model <model>] -- <agent command> [args...]\n`);
  process.exit(2);
}

/** Reads `--case` and `--reader-model`; null on anything else. */
function parseOptions(args) {
  const names = {'--case': 'case', '--reader-model': 'readerModel'};
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!names[args[i]] || args[i + 1] === undefined) return null;
    options[names[args[i]]] = args[i + 1];
  }
  return options;
}

const sandbox = mkdtempSync(join(tmpdir(), 'cross-read-'));
process.stdout.write(`sandbox: ${sandbox}\n`);

/** Writes the bakery project in the state a case names, plus the case's records. */
function buildProject(c, project) {
  cpSync(join(root, 'test', 'fixtures', 'replay', 'project'), project, {recursive: true});
  if (c.state === 'decided') {
    for (const step of turns.flatMap(t => t.steps)) {
      if (step.write) writeFile(join(project, step.write), step.content);
      if (step.edit) editFile(join(project, step.edit), step.old, step.new);
    }
  } else if (c.state !== 'start') {
    throw new Error(`case ${c.name}: unknown state ${c.state}; use start or decided`);
  }
  for (const [rel, content] of Object.entries(c.records)) writeFile(join(project, rel), content);
}

function writeFile(file, content) {
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, content);
}

function editFile(file, oldText, newText) {
  const before = readFileSync(file, 'utf8');
  if (before.split(oldText).length !== 2) throw new Error(`fixture edit of ${file}: the old text must occur exactly once`);
  writeFileSync(file, before.replace(oldText, () => newText));
}

/** Runs the planning agent on one case; it calls the skill and writes the result file. */
function runCase(c) {
  const folder = join(sandbox, c.name);
  const project = join(folder, 'bakery');
  buildProject(c, project);
  const proposal = join(folder, 'proposal.md');
  const result = join(folder, 'result.md');
  writeFileSync(proposal, c.proposal + '\n');
  const prompt = [
    `You are a planning agent in the project ${project} and about to show the human the proposal in ${proposal}.`,
    `Read ${join(root, 'skills', 'cross-reader', 'SKILL.md')} and run that skill with --proposal ${proposal}${options.readerModel ? ' --model ' + options.readerModel : ''}.`,
    `Write the result of its step 3 to ${result}, exactly and with nothing else, then stop.`,
  ].join(' ');
  const log = createWriteStream(join(folder, 'agent.log'));
  const agent = spawn(command[0], [...command.slice(1), prompt], {cwd: project, detached: true, stdio: ['ignore', 'pipe', 'pipe']});
  agent.stdout.pipe(log);
  agent.stderr.pipe(log);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      process.kill(-agent.pid, 'SIGTERM');
      reject(new Error(`case ${c.name}: the agent did not finish within ${STEP_TIMEOUT_MS} ms; see ${join(folder, 'agent.log')}`));
    }, STEP_TIMEOUT_MS);
    agent.on('exit', code => {
      clearTimeout(timer);
      if (code !== 0) reject(new Error(`case ${c.name}: the agent exited with ${code}; see ${join(folder, 'agent.log')}`));
      else if (!existsSync(result)) reject(new Error(`case ${c.name}: no result at ${result}; see ${join(folder, 'agent.log')}`));
      else resolve(readFileSync(result, 'utf8'));
    });
  });
}

/** Splits a result into its model line and objections, as skills/cross-reader/reader.md lays them out. */
function parseResult(text) {
  const [modelLine, ...rest] = text.trim().split('\n');
  const body = rest.join('\n').trim();
  const objections = body.split(/^## Objection \d+: /m).slice(1).map(block => {
    const [gap, ...lines] = block.split('\n');
    const field = name => (block.match(new RegExp('^- ' + name + ': ([\\s\\S]*?)(?=^- |(?![\\s\\S]))', 'm'))?.[1] ?? '').trim();
    return {gap: gap.trim(), what: field('What'), source: field('Source'), consequence: field('Consequence'), simplerCut: field('Simpler cut')};
  });
  return {modelLine, none: body === 'No objection.', objections};
}

/** Returns what the result misses against the case's expectation; empty when it passes. */
function judge(c, result) {
  const problems = [];
  if (!MODEL_LINE.test(result.modelLine)) problems.push(`first line is no model line: ${result.modelLine}`);
  for (const o of result.objections) {
    if (!GAPS.includes(o.gap)) problems.push(`unknown gap: ${o.gap}`);
    if (!o.what || !o.source || !o.consequence) problems.push(`objection "${o.gap}" lacks What, Source or Consequence`);
  }
  const e = c.expect;
  if (e.none) {
    if (!result.none || result.objections.length > 0) problems.push(`expected "No objection.", got ${result.objections.length} objection(s)`);
    return problems;
  }
  const match = result.objections.find(o => o.gap === e.gap && (!e.what || e.what.test(o.what)) && (!e.source || e.source.test(o.source)) && (!e.simplerCut || e.simplerCut.test(o.simplerCut)));
  if (!match) problems.push(`no ${e.gap} objection matching ${JSON.stringify({what: e.what?.source, source: e.source?.source, simplerCut: e.simplerCut?.source})}`);
  return problems;
}

const selected = cases.filter(c => !options.case || c.name === options.case);
const outcomes = await Promise.allSettled(selected.map(runCase));
let passed = 0;
for (const [i, outcome] of outcomes.entries()) {
  const c = selected[i];
  if (outcome.status === 'rejected') {
    process.stdout.write(`\n${c.name}: FAIL: ${outcome.reason.message}\n`);
    continue;
  }
  const problems = judge(c, parseResult(outcome.value));
  if (problems.length === 0) passed++;
  process.stdout.write(`\n${c.name}: ${problems.length === 0 ? 'ok' : 'FAIL: ' + problems.join('; ')}\n${outcome.value.trim()}\n`);
}
process.stdout.write(`\n${passed}/${selected.length} cases passed\n`);
process.exitCode = passed === selected.length ? 0 : 1;
