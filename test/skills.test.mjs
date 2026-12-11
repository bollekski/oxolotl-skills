// Every skill's own text stays agent-neutral: the name of an agent or host appears only in the
// adapters that bind it (AGENTS.md, "Skills").
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, it} from 'node:test';

const skillsRoot = join(dirname(dirname(fileURLToPath(import.meta.url))), 'skills');
const skills = readdirSync(skillsRoot);

function adapterNames(skill) {
  return readdirSync(join(skillsRoot, skill, 'adapters')).map(f => f.replace(/\.md$/, ''));
}

/** The skill's own texts: every Markdown file in its folder, adapters excluded. */
function ownTexts(skill) {
  const folder = join(skillsRoot, skill);
  return readdirSync(folder).filter(f => f.endsWith('.md')).map(f => ({file: f, text: readFileSync(join(folder, f), 'utf8')}));
}

const brandWords = [...new Set(skills.flatMap(adapterNames).flatMap(name => [name, name.split('-')[0]]))];

describe('skill texts', () => {
  for (const skill of skills) {
    it(`${skill} names no agent or host outside its adapters`, () => {
      for (const {file, text} of ownTexts(skill)) {
        for (const word of brandWords) assert.doesNotMatch(text, new RegExp('\\b' + word + '\\b', 'i'), `${skill}/${file}: ${word}`);
      }
    });
  }
});
