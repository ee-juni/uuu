# AGENTS.md

Instructions for agents that maintain this repository. This file is for working on uuu, not for using it. The skill itself is `skills/uuu/SKILL.md`.

## What uuu is for

uuu reduces AI slop in user interfaces: the tells that make a screen look generated or templated. It is not a style guide for making screens beautiful. When a change trades slop reduction for taste, slop reduction wins. Open work is in [`docs/TODO.md`](docs/TODO.md).

## Layout

| Path | What it is | Ships to users |
| --- | --- | --- |
| `skills/uuu/SKILL.md` | The skill: rules that always hold, surface modes, audit-fix-verify workflow, building new, the 52-item checklist | Yes |
| `skills/uuu/references/build.md` | Fast path read when building a new screen | Yes |
| `skills/uuu/references/*.md` | One file per rule group (T, L, C, K, B, M), plus `ai-tells.md` and `review-checklist.md` | Yes |
| `skills/uuu/scripts/lint.mjs` | Lints a rendered page in a browser (Playwright) | Yes |
| `.claude-plugin/` | Claude Code plugin and marketplace manifests | Plugin install only |
| `README.md`, `CHANGELOG.md`, `NOTICE.md`, `LICENSE` | Public docs, history, third-party notices, MIT license | No |
| `assets/` | README images; sources and render script in `assets/src/` | No |
| `docs/TODO.md`, `AGENTS.md` | Maintenance notes | No |

`npx skills add ee-juni/uuu` copies only `skills/uuu/`. Anything an agent needs at run time must live there.

## Rules for changing the skill

1. Keep `SKILL.md` at 200 lines or fewer. Push detail into a reference file.
2. Keep all 52 rule IDs (T1–T7, L1–L9, C1–C5, K1–K12, B1–B9, M1–M10). Each ID keeps its heading, a before and after, and a "Leave it when" exception. After any edit, diff the IDs against the previous version.
3. `build.md` stays short (about 150 lines) and self-sufficient for building new. It holds no copyable examples: use placeholders such as `<top entity>`, never real-looking names, hex values or counts that a model could paste.
4. Never invent numbers, quotes, credits or results, in the skill or the README.
5. Write in plain words. The skill must pass its own microcopy rules: no hype words, no arrows on buttons, no decorative punctuation.
6. Keep the skill tool-agnostic. It must work in Claude Code, Codex and other agents, with or without a browser.
7. Every relative link inside `skills/uuu/` must resolve. Check them after moving or renaming anything.

## Sources and licenses

Every idea taken from another project is credited in the README credits table and, where its license requires, in `NOTICE.md`. heydamir/unslop is CC BY 4.0: its ideas are rewritten in new words and the attribution stays. Do not copy text from any source beyond a short quote. Check for shared runs of eight or more words against a source before adding material from it.

## Evaluating a change

A change to the rules is not done until it is measured.

- Smoke test: build one page per prompt with the changed skill, run `node skills/uuu/scripts/lint.mjs --quiet <file>`, and look at the 1440×900 render. Expect 0 flags.
- Comparison: same prompt and model for every arm, at least 5 samples per arm per prompt, at least 2 prompts. Arms are the new version, the current release, and no skill.
- Isolation: each run gets its own HOME and TMPDIR with no global agent rules and no other skills or plugins. Confirm from the transcripts that only the arm's skill loaded and nothing was delegated to another agent.
- Judging: blind, randomized labels, small batches. Slop (lint flags and the "looks AI-made" score) is the primary metric. The 24-point rubric is secondary. Report means with 95% bootstrap intervals and permutation p-values.
- Report limits honestly: same-model judge, prompt types covered, sample size.

## Releasing

1. Bump `version` in `.claude-plugin/plugin.json` (semver).
2. Add an entry to `CHANGELOG.md` saying what changed and why.
3. Update the README when install, usage or results change. Results come only from an eval that was actually run.
4. Commit as `J. Lee <ee-juni@users.noreply.github.com>` and push to `main`.
5. Verify from GitHub in a temp directory: `npx -y skills add ee-juni/uuu -y --agent claude-code`, then check that `SKILL.md`, every reference and `scripts/lint.mjs` installed.
