# North Star: oxolotl-skills

oxolotl-skills is a collection of agent skills for people who work with AI coding agents. Each
skill runs on its own, without oxolotl. oxolotl ships them too, so its users get them in the same
install.

This file gives a direction, not a contract. What one skill does and must not do lives in its
requirement under `reqs/`.

## Direction

- Skills that make a human's work with agents safer and less tiring: a second agent beside a
  session catches what a tired human lets through. The first skill, the **companion**, watches a
  planning session and tells the human what does not fit.
- Each skill installs in one step into the skill folders of the agents a user runs.
- Open source under MIT. A skill from here reaches people who do not use oxolotl and leads them
  to it.

## Principles

- A skill runs without oxolotl. oxolotl ships a pinned copy and drives a skill only through the
  arguments the skill documents.
- Nothing depends on one agent or host. A skill's text names capabilities; a brand appears only
  in the adapter that binds it.
- Simple enough for an axolotl: one install, one start, few concepts.
- Code and documentation are English. A skill talks to the human in the human's language.
