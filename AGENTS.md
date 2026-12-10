# oxolotl-skills

What it is: `north-star.md`.

## Skills

A skill lives in `skills/<name>/` with everything it runs: `SKILL.md`, its scripts, and one adapter
per agent or host it reads. Its text speaks to any user of an agent: oxolotl's work items,
stages and `oxo` stay out, and an integration with oxolotl goes through the skill's documented
arguments. A brand (an agent, a host) appears only in the adapter that binds it and in that
adapter's facts.

Tests live under `test/`.

<!-- oxo init -->
## Project workflow

- Read `north-star.md`, if present, before changing project direction or design.
- Follow the rule packages under `docs/rules/`, if present.
- Before editing files, read the repository rules that apply to them and `principles` in `.oxolotl/oxolotl.json`.
- For work items and runs, use the `oxolotl` skill and `oxo`.
- Before committing, run every command under `verify` in `.oxolotl/oxolotl.json` from the project root.
<!-- /oxo init -->
