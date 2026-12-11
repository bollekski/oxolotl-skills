// The cross-reader's texts tell a planning agent when to call it and how to show the result, and the
// README installs it in one step (story cross-reader/010-cross-reader-skill).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, it} from 'node:test';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = rel => readFileSync(join(root, rel), 'utf8');
const skill = read('skills/cross-reader/SKILL.md');
const reader = read('skills/cross-reader/reader.md');
const readme = read('README.md');

describe('cross-reader SKILL.md', () => {
  it('documents every argument a caller passes', () => {
    for (const arg of ['--proposal', '--records', '--model']) assert.match(skill, new RegExp('`' + arg + ' <'), arg);
  });

  it('tells the planning agent to call it before a decision that is expensive to reverse', () => {
    assert.match(skill, /## When to call it\n\nCall it for every proposal on a decision that is \*\*expensive to reverse\*\*/);
  });

  it('tells the planning agent to show proposal and objections together', () => {
    assert.match(skill, /\*\*Show the human\*\* the proposal and the objections together, in one message/);
  });

  it('has the result name the model, and say when it is the caller\'s', () => {
    assert.match(skill, /Model: <model id> \(another model than the caller's\)/);
    assert.match(skill, /Model: <model id> \(the caller's model: <why no other model could run>\)/);
  });
});

describe('cross-reader reader.md', () => {
  it('returns objections in a fixed layout, or exactly "No objection."', () => {
    for (const label of ['## Objection 1: <gap>', '- What:', '- Source:', '- Consequence:', '- Simpler cut:']) assert.ok(reader.includes(label), label);
    assert.match(reader, /```\nNo objection\.\n```/);
  });
});

describe('README.md', () => {
  it('installs the cross-reader for both first agents in one command', () => {
    assert.match(readme, /^npx skills add \S+ --skill cross-reader -g -a claude-code -a codex$/m);
  });
});
