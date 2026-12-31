# uuu

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <img src="assets/hero.png" width="1200" alt="The same bike repair shop screen before and after uuu. Before: a purple gradient banner with a greeting, a sparkle button, invented statistics and a badge on every row leaves room for three repairs, with twelve faults marked by rule ID. After: a quiet side navigation, a count of repairs by status, and one table with all six repairs due today, each with due time, hook, bike, customer, work, status and estimate, then the estimated total. There is one filled button, and red appears only where a repair is waiting for a part.">
</picture>

uuu (ultimate UI unslop) is a skill for coding agents that finds and fixes the habits that make an interface look generated.

```bash
npx skills add ee-juni/uuu
```

It looks for decoration with no meaning, text nobody needs, edges that almost line up, screens that do not match, and states nobody opened.

It covers web apps, landing pages, dashboards, forms, mobile apps, mockups and UI copy. The instructions are Markdown. A small Node script, `scripts/lint.mjs`, measures a rendered page; it is optional, and the skill works without it.

## Install

The command above uses the [skills CLI](https://github.com/vercel-labs/skills) and works for Claude Code, Codex, Cursor and other agents. It installs into the current project. Add `-g` to install for your user account:

```bash
npx skills add ee-juni/uuu -g
```

As a Claude Code plugin, enter these one at a time inside Claude Code:

```text
/plugin marketplace add ee-juni/uuu
```

```text
/plugin install uuu@uuu
```

By hand:

```bash
git clone https://github.com/ee-juni/uuu.git
mkdir -p ~/.claude/skills
cp -R uuu/skills/uuu ~/.claude/skills/uuu
```

Copy to one of these folders, depending on the agent and the scope:

| Agent | One project | Your user account |
| --- | --- | --- |
| Claude Code | `.claude/skills/uuu` | `~/.claude/skills/uuu` |
| Agents that read `.agents` | `.agents/skills/uuu` | `~/.agents/skills/uuu` |

## Use

Ask in your own words:

- "Unslop the settings page."
- "Audit the checkout on a phone. Do not change anything yet."
- "These three screens look like different apps. Make them match."
- "Rewrite the error messages in the signup form."
- "Build a bookings page for a tennis club with uuu."

In Claude Code you can also type `/uuu`, or `/uuu:uuu` if you installed the plugin.

## How it works

The agent names the surface mode first, because a landing page and a dashboard need different rules.

| Mode | Typical screens | What leads |
| --- | --- | --- |
| Persuade | Landing, pricing, campaign | One strong visual and one action |
| Operate | App, dashboard, settings, checkout | The data and controls for the job |
| Read | Docs, article, help, changelog | The text |
| Experience | Portfolio, gallery, game | The work itself |

When it builds a new screen, it reads only [build.md](skills/uuu/references/build.md), a short file with the mode rules, starting tokens, the first-screen budget and the truth rules. The other reference files are for auditing or restyling a screen that already exists.

Then it works in three steps:

1. **Audit.** Open the screens at real widths, in both themes and in their empty, loading and error states. Measure edges and gaps, then score the result out of 24.
2. **Fix.** Delete first, then repair shared components, then single screens. A heavy redesign waits for your approval.
3. **Verify.** Measure again, use every changed control, and confirm that no link, field or handler was lost. The report lists what was fixed, what was left alone, what needs your decision and what was not checked.

Colors, fonts, layouts and wording you chose stay. If one conflicts with a rule, the report says so.

The audit also opens the states that a screenshot of the main screen leaves out:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/rules-dark.png">
  <img src="assets/rules.png" width="1200" alt="Three before and after pairs. Errors, rule M7: 'Oops! Something went wrong' becomes 'Pickup text not sent. Marek Lind has no mobile number' with an Add number button. Dialogs, rules M5 and M10: 'Are you sure?' with No and Yes becomes 'Delete Marek Lind? This also deletes 4 past repairs forever' with Cancel and Delete customer. Failed loads, rule B5: 'Nothing here yet!' becomes 'Could not load repairs. Nothing was changed' with a Try again button.">
</picture>

## Lint

`scripts/lint.mjs` opens a page in a browser and measures what a script can measure: purple hues, gradients and glows, the number of font sizes, numeric columns, badges in rows, filled buttons on the first screen and in each section below it, rows on the first screen, emoji, sparkles, hype words, headlines split into italics, scroll cues, reduced motion, sideways overflow, and whether a filter survives a reload.

```bash
node skills/uuu/scripts/lint.mjs index.html --mode operate --quiet
```

It needs Node and a browser driver: `playwright-core`, `playwright`, `puppeteer-core` or `puppeteer`, plus Chrome or Chromium. If the driver is installed globally, set `NODE_PATH` to that folder. `CHROME_PATH` points at a specific browser. Without a driver it checks the source only and says so.

- `--mode` is `operate`, `persuade`, `read` or `experience`. It sets the limits for font sizes and first-screen rows.
- `--quiet` prints only the flags and one line of counts.
- `--json` prints the full result as JSON.
- `--help` lists the rest.

The skill runs it with `--quiet` once after the batched fix and once at verify. A flag is a lead, not a verdict: some have a good reason to stay.

## Results

Version 2 was compared with version 1 and with no skill on two operations dashboards, each built as one HTML file. Each arm built each dashboard five times, so each arm has 10 pages. Claude Opus 5.6 at high effort built every page and judged them blind, with Codex delegation and other skills switched off.

| | v2 | v1 | No skill |
| --- | ---: | ---: | ---: |
| Blind score, out of 24 | 22.1 | 19.4 | 16.1 |
| Lint flags per page | 0.0 | 0.8 | 2.6 |
| Full rows on the first screen at 1440×900 | 7.8 | 5.0 | 5.3 |
| Cost per page | $2.02 | $2.27 | $1.58 |

v2 scored 2.7 points above v1 and cost 11% less. It was not faster: wall time was about the same as v1. A v2 page ranked first in all six judging batches.

Limits: the same model built and judged the pages, and the judge's rubric asks for some of the targets v2 teaches. Only single-file HTML dashboards were tested, with 10 pages per arm. Version 2.1 fixes faults found in those pages, mainly summary sentences that did not match the data. It passed a smoke test of two pages, but it has not been through the same blind comparison.

### Version 2.2 against 2.1

A smaller test compared 2.2 with 2.1 on 12 pages: a landing page prompt built four times per version, and a dashboard prompt built twice per version. The averages favored 2.2, but **no difference was statistically significant**.

| Average over 6 pages each | v2.2 | v2.1 | p |
| --- | ---: | ---: | ---: |
| Blind "looks AI-made" score, 1 to 10, lower is better | 2.67 | 3.50 | 0.14 |
| Blind score, out of 24 | 22.2 | 21.0 | 0.08 |
| Flags per page from the 13 lint checks both versions share | 0.50 | 0.67 | 1.00 |
| Cost per page | $2.19 | $2.18 | 0.99 |

Limits: Claude Opus 5.6 built the pages, and one blind judge from the same model family scored them. There was no arm without a skill. All eight landing pages, from both versions, came out with a yellow hero and a dark green accent, so 2.2 does not solve pages looking alike. Two rules were added after this test and have not been measured: no value or status repeated across sections (M1), and a summary above a shortened side list (K11).

## Roadmap: static lint (v3)

`scripts/lint.mjs` checks the rendered page. A later version may also check source code while the agent writes it, for rules such as gradients, sparkle icons, arrows on buttons and separator characters. Two projects are references for that idea: [jakubkrehel/outtrue](https://github.com/jakubkrehel/outtrue), a set of design lint rules for Oxlint and ESLint, and the [Fluid Functionalism Guardrails](https://www.fluidfunctionalism.com/docs/guardrails). Nothing in uuu is taken from them yet.

## Checklist

The 52 items have IDs, so a report can point to the exact rule. Each has a fix and a case where the rule does not apply.

<details>
<summary><b>Words</b> (M1-M10): helper text, headings, hype, button labels, errors, invented claims</summary>

| ID | Rule |
| --- | --- |
| [M1](skills/uuu/references/microcopy.md#m1-delete-helper-text-that-repeats-the-label) | Delete helper text that repeats the label |
| [M2](skills/uuu/references/microcopy.md#m2-name-the-thing-in-the-heading) | Name the thing in the heading |
| [M3](skills/uuu/references/microcopy.md#m3-delete-ai-hype-words) | Delete AI hype words |
| [M4](skills/uuu/references/microcopy.md#m4-no-eyebrow-labels) | No eyebrow labels |
| [M5](skills/uuu/references/microcopy.md#m5-buttons-name-the-action) | Buttons name the action |
| [M6](skills/uuu/references/microcopy.md#m6-never-invent-numbers-proof-or-policies) | Never invent numbers, proof or policies |
| [M7](skills/uuu/references/microcopy.md#m7-say-what-went-wrong) | Say what went wrong |
| [M8](skills/uuu/references/microcopy.md#m8-words-customers-know) | Words customers know |
| [M9](skills/uuu/references/microcopy.md#m9-skip-the-greeting) | Skip the greeting |
| [M10](skills/uuu/references/microcopy.md#m10-keep-what-changes-the-decision) | Keep what changes the decision |

Fixes, examples and exceptions: [microcopy.md](skills/uuu/references/microcopy.md)

</details>

<details>
<summary><b>Color and surface</b> (C1-C5): gradients, default palettes, color with meaning, stripes, nested boxes</summary>

| ID | Rule |
| --- | --- |
| [C1](skills/uuu/references/color.md#c1-no-glows-gradients-or-colored-shadows) | No glows, gradients or colored shadows |
| [C2](skills/uuu/references/color.md#c2-no-beige-default-either) | No beige default either |
| [C3](skills/uuu/references/color.md#c3-color-only-for-meaning) | Color only for meaning |
| [C4](skills/uuu/references/color.md#c4-no-colored-left-borders) | No colored left borders |
| [C5](skills/uuu/references/color.md#c5-fewer-borders-no-boxes-in-boxes) | Fewer borders, no boxes in boxes |

Fixes, examples and exceptions: [color.md](skills/uuu/references/color.md)

</details>

<details>
<summary><b>Components and icons</b> (K1-K12): primary buttons, badges, icons, photos, logos, accessible controls</summary>

| ID | Rule |
| --- | --- |
| [K1](skills/uuu/references/components-states.md#k1-one-primary-button-per-view) | One primary button per view |
| [K2](skills/uuu/references/components-states.md#k2-badges-are-for-exceptions) | Badges are for exceptions |
| [K3](skills/uuu/references/components-states.md#k3-one-component-per-kind-of-job) | One component per kind of job |
| [K4](skills/uuu/references/components-states.md#k4-controls-next-to-what-they-change) | Controls next to what they change |
| [K5](skills/uuu/references/components-states.md#k5-real-icons-one-set-not-the-untouched-default) | Real icons, one set, not the untouched default |
| [K6](skills/uuu/references/components-states.md#k6-no-sparkle-icon) | No sparkle icon |
| [K7](skills/uuu/references/components-states.md#k7-no-arrows-on-buttons) | No arrows on buttons |
| [K8](skills/uuu/references/components-states.md#k8-real-photos-not-drawn-ones) | Real photos, not drawn ones |
| [K9](skills/uuu/references/components-states.md#k9-famous-brands-logos-not-a-list-of-names) | Famous brands: logos, not a list of names |
| [K10](skills/uuu/references/components-states.md#k10-number-only-real-steps) | Number only real steps |
| [K11](skills/uuu/references/components-states.md#k11-critique-it-then-delete-more) | Critique it, then delete more |
| [K12](skills/uuu/references/components-states.md#k12-real-buttons-and-links) | Real buttons and links |

Fixes, examples and exceptions: [components-states.md](skills/uuu/references/components-states.md)

</details>

<details>
<summary><b>Layout and spacing</b> (L1-L9): alignment, page width, spacing scale, nested corners, consistency</summary>

| ID | Rule |
| --- | --- |
| [L1](skills/uuu/references/layout-spacing.md#l1-zero-pixel-alignment) | Zero-pixel alignment |
| [L2](skills/uuu/references/layout-spacing.md#l2-same-width-on-every-page) | Same width on every page |
| [L3](skills/uuu/references/layout-spacing.md#l3-short-spacing-scale-used-to-group) | Short spacing scale, used to group |
| [L4](skills/uuu/references/layout-spacing.md#l4-concentric-corners) | Concentric corners |
| [L5](skills/uuu/references/layout-spacing.md#l5-one-app-not-several) | One app, not several |
| [L6](skills/uuu/references/layout-spacing.md#l6-one-strong-visual-anchor) | One strong visual anchor |
| [L7](skills/uuu/references/layout-spacing.md#l7-no-grid-or-dot-backgrounds) | No grid or dot backgrounds |
| [L8](skills/uuu/references/layout-spacing.md#l8-thin-stable-scrollbars) | Thin, stable scrollbars |
| [L9](skills/uuu/references/layout-spacing.md#l9-placement-that-real-apps-agree-on) | Placement that real apps agree on |

Fixes, examples and exceptions: [layout-spacing.md](skills/uuu/references/layout-spacing.md)

</details>

<details>
<summary><b>Type and formats</b> (T1-T7): font sizes, typeface, number columns, dates, punctuation</summary>

| ID | Rule |
| --- | --- |
| [T1](skills/uuu/references/typography.md#t1-three-or-four-font-sizes) | Three or four font sizes |
| [T2](skills/uuu/references/typography.md#t2-a-chosen-typeface-not-the-default-one) | A chosen typeface, not the default one |
| [T3](skills/uuu/references/typography.md#t3-numbers-that-line-up) | Numbers that line up |
| [T4](skills/uuu/references/typography.md#t4-one-format-per-kind-of-value) | One format per kind of value |
| [T5](skills/uuu/references/typography.md#t5-plain-punctuation) | Plain punctuation |
| [T6](skills/uuu/references/typography.md#t6-text-gets-the-width-it-needs) | Text gets the width it needs |
| [T7](skills/uuu/references/typography.md#t7-no-separator-characters-between-facts) | No separator characters between facts |

Fixes, examples and exceptions: [typography.md](skills/uuu/references/typography.md)

</details>

<details>
<summary><b>Behavior and states</b> (B1-B9): clickable rows, dialogs, loading, toasts, motion, filters in the URL</summary>

| ID | Rule |
| --- | --- |
| [B1](skills/uuu/references/motion-behavior.md#b1-the-full-row-opens-it) | The full row opens it |
| [B2](skills/uuu/references/motion-behavior.md#b2-rows-answer-the-pointer) | Rows answer the pointer |
| [B3](skills/uuu/references/motion-behavior.md#b3-never-nest-dialogs) | Never nest dialogs |
| [B4](skills/uuu/references/motion-behavior.md#b4-nothing-jumps) | Nothing jumps |
| [B5](skills/uuu/references/motion-behavior.md#b5-one-skeleton-then-the-truth) | One skeleton, then the truth |
| [B6](skills/uuu/references/motion-behavior.md#b6-live-means-live) | Live means live |
| [B7](skills/uuu/references/motion-behavior.md#b7-no-toast-for-the-obvious) | No toast for the obvious |
| [B8](skills/uuu/references/motion-behavior.md#b8-stop-fading-everything-in) | Stop fading everything in |
| [B9](skills/uuu/references/motion-behavior.md#b9-filters-search-and-tabs-live-in-the-url) | Filters, search and tabs live in the URL |

Fixes, examples and exceptions: [motion-behavior.md](skills/uuu/references/motion-behavior.md)

</details>

Two more files support the audit: [searches for common tells](skills/uuu/references/ai-tells.md) and the [score, regression check and report template](skills/uuu/references/review-checklist.md).

## Credits

The starting point is "How to unslop your UI", a five-part video series on X by gokhan ([@gkurttech](https://x.com/gkurttech)): [Part 1](https://x.com/gkurttech/status/2136014514784989589), [Part 2](https://x.com/gkurttech/status/2136422260567314558), [Part 3](https://x.com/gkurttech/status/2137095387035128179), [Part 4](https://x.com/gkurttech/status/2137453999968153607) and [Part 5](https://x.com/gkurttech/status/2137800281685471526). Its 50 rules are the base of the checklist, and the reference files cite them by number.

These projects shaped the rest:

| Project | License | What uuu took from it |
| --- | --- | --- |
| [una/unslop-ui](https://github.com/una/unslop-ui) by Una Kravets | MIT | The "leave it when" exceptions, measuring with `getBoundingClientRect`, and the rule that the user's choice wins |
| [gwevans/skills](https://github.com/gwevans/skills) by Grant Evans | MIT | Ideas from its deslop-ui skill: one term per concept, and neutral destructive actions in lists |
| [Post on X](https://x.com/gwevans6/status/2138319284417810651) by Grant Evans | None stated | Two ideas: show a value or status in only one section of a screen, and put a computed summary above a shortened side list |
| [heydamir/unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Direction before edits, the heavy, light or healthy decision, and ordered passes |
| [erkamyaman/unslop-anything](https://github.com/erkamyaman/unslop-anything) by Erkam Yaman | MIT | The 24-point score, the three-person walk, the wiring check, and the "Ask first" and "Not checked" report sections |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | The four surface modes |
| [google-gemini/demolab](https://github.com/google-gemini/demolab) by the Gemini team | Apache-2.0 | Ideas from its gemini-frontend-design skill: the half-and-half hero as a template, content pages that open without a hero, decorative labels, split headlines and scroll cues as tells, no palette or typeface from mood words, and checking the page below the first screen |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | MIT | A quality floor that does not bend, and honest empty slots in place of invented content |
| [rileycx/better-microcopy](https://github.com/rileycx/better-microcopy) | 0BSD | Keeping information that changes a decision, and writing the button label first |
| [agnogad/i-dont-know-design](https://github.com/agnogad/i-dont-know-design) (idnd) by agnogad | MIT | Indirectly, through unslop-anything: the fix-cost ladder behind "take the cheapest fix that solves the cause" |

The ideas from heydamir/unslop were adapted and rewritten in new words for this skill. Damir Sokolovsky does not endorse uuu.

Copyright notices for these projects are in [NOTICE.md](NOTICE.md).

## License

[MIT](LICENSE)
