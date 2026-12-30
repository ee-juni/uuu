# TODO

Work on the skill itself and on how it is tested. The skill is in `skills/uuu/`. Read [`AGENTS.md`](../AGENTS.md) before you change anything.

Format: `- [ ]` open, `- [x]` done. Put the version it shipped in after a done item. Move done items to the Done section rather than deleting them.

## Now: slop focus

The goal of uuu is fewer AI tells, not prettier screens. These items measure and reduce slop directly.

- [ ] Make slop the main metric of every eval: lint flags plus a blind "does this look AI-made" score (1–10). Report the 24-point rubric as secondary.
- [ ] Add a sameness metric: compare outputs of the same arm for palette hue, type scale, layout and chart style. A high score counts as slop, because outputs that all look alike are a new template.
- [ ] Reduce convergence. 2.1 smoke runs both picked `--hue: 160`, and v2 outputs drift toward blue-gray bars with one red. Make the direction step derive hue, type and one product-specific detail from the subject, and lint for it.
- [ ] Test where slop is heavy: a landing page prompt, a React + Tailwind + shadcn prompt, and a smaller or faster model as the generator.
- [ ] Split the checklist into a slop floor (tells that always fail) and craft rules (density, URL state, truth). Keep both, but report them apart.

## Next: static lint (v3)

`scripts/lint.mjs` checks the rendered page. Static lint checks source while the agent writes it.

- [ ] When a project already runs Oxlint or ESLint, have the skill enable [outtrue](https://github.com/jakubkrehel/outtrue) (MIT) and run it after each batched fix. Decide which presets and options fit uuu.
- [ ] Write a uuu lint plugin for Oxlint/ESLint covering rules outtrue does not: gradients and glows, sparkle icons, arrows on buttons, hype words, `|` and `·` separators, eyebrow pills, the untouched default font.
- [ ] Use the [Fluid Functionalism Guardrails](https://www.fluidfunctionalism.com/docs/guardrails) as a model for rule wording ("Always" / "Never" plus the fix). Do not copy its design-system values.
- [ ] Validate v3 with a multi-file React + Tailwind prompt, since single-file HTML cannot exercise JSX lint.
- [ ] If anything is adapted from outtrue or Fluid Functionalism, add it to the README credits and `NOTICE.md`.

## Eval harness

- [ ] Move the experiment harness into the repo under `evals/`: prompts, isolated runner (separate HOME and TMPDIR per run, no global agent rules, no other skills), render script, metrics, blind-judge prompts, stats and report builder.
- [ ] Use a judge from a different model family than the generator, or add human ratings for a subset, to check the same-model bias.
- [ ] Run a blind comparison of 2.1 against 2.0 (2.1 shipped with a smoke test only).
- [ ] Test chart color precedence with `dataviz` (or another chart skill) actually active. In the 2.0 retest it was blocked, so the rule is untested.

## Skill

- [ ] Cut output tokens, which set wall-clock time (r = 0.88 in the 2.0 retest): reuse small, tested snippets for URL state, drawer and error switching instead of rewriting them.
- [ ] Add lint checks: computed-summary consistency where it can be detected, and a sample-data notice in error and empty states.
- [ ] Look into the skills.sh Snyk rating ("Medium · 1 issue") shown during `npx skills add` and fix it if it applies.

## Done

- [x] Build fast path `references/build.md`, one-round cap, chart color rules, first-screen 5-row budget, fourth generated look, `scripts/lint.mjs` (2.0.0)
- [x] Truth rules, placeholder examples in `build.md`, `lint.mjs --quiet` (2.1.0)
