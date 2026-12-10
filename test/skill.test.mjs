// The companion's SKILL.md stays agent-neutral and documents what a caller passes (story companion/030-companion-skill).
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, it} from 'node:test';

const folder = join(dirname(dirname(fileURLToPath(import.meta.url))), 'skills', 'companion');
const skill = readFileSync(join(folder, 'SKILL.md'), 'utf8');
const adapters = readdirSync(join(folder, 'adapters')).map(f => f.replace(/\.md$/, ''));

describe('companion SKILL.md', () => {
  it('documents every argument a caller passes', () => {
    for (const arg of ['--session', '--findings']) assert.match(skill, new RegExp('`' + arg + ' <'), arg);
  });

  it('names no agent or host: each adapter name and its brand word stay in the adapter', () => {
    for (const name of adapters) {
      for (const word of [name, name.split('-')[0]]) assert.doesNotMatch(skill, new RegExp('\\b' + word + '\\b', 'i'), word);
    }
  });
});
