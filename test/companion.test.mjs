// The companion's SKILL.md documents what a caller passes (story companion/030-companion-skill).
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, it} from 'node:test';

const skill = readFileSync(join(dirname(dirname(fileURLToPath(import.meta.url))), 'skills', 'companion', 'SKILL.md'), 'utf8');

describe('companion SKILL.md', () => {
  it('documents every argument a caller passes', () => {
    for (const arg of ['--session', '--findings']) assert.match(skill, new RegExp('`' + arg + ' <'), arg);
  });
});
