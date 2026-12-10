# North Star: oxolotl-skills

oxolotl-skills is a collection of agent skills for people who work with AI coding agents. Each
skill runs on its own, without oxolotl. oxolotl ships them too, so its users get them in the same
install.

The first skill is the **companion**: a second agent beside an agent session in which a human
plans or decides something with an agent. It reads every turn of that session and checks it
against the conversation, the files the session wrote and the records of the project. It speaks
only when something does not fit, only to the human, and with a suggested answer the human can
pass on.

## Goal

- The companion catches what a tired human lets through: an unconfirmed premise, a contradiction
  with an earlier answer or record, an edge case nobody named, a consequence left unsaid,
  complexity that grows by patching, an answer of the human that never reaches a record.
- Each skill installs in one step into the skill folders of the agents a user runs.
- Open source under MIT. A skill from here reaches people who do not use oxolotl and leads them
  to it.

## Principles

- A skill runs without oxolotl. oxolotl ships a pinned copy and drives a skill only through the
  arguments the skill documents.
- Nothing depends on one agent or host. Reading a session goes through one adapter per agent; a
  skill's text names capabilities, and a brand appears only in the adapter that binds it.
- A watching skill is quiet by default: it speaks only with a finding, and each finding names its
  source and its consequence. The human decides; the skill never writes into the watched session.
- Simple enough for an axolotl: one install, one start, few concepts.
- Code and documentation are English. A skill talks to the human in the human's language.
