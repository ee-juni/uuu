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

It covers web apps, landing pages, dashboards, forms, mobile apps, mockups and UI copy. The skill is Markdown only and has no dependencies.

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
| [heydamir/unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | Direction before edits, the heavy, light or healthy decision, and ordered passes |
| [erkamyaman/unslop-anything](https://github.com/erkamyaman/unslop-anything) by Erkam Yaman | MIT | The 24-point score, the three-person walk, the wiring check, and the "Ask first" and "Not checked" report sections |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Apache-2.0 | The four surface modes |
| [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | MIT | A quality floor that does not bend, and honest empty slots in place of invented content |
| [rileycx/better-microcopy](https://github.com/rileycx/better-microcopy) | 0BSD | Keeping information that changes a decision, and writing the button label first |
| [agnogad/i-dont-know-design](https://github.com/agnogad/i-dont-know-design) (idnd) by agnogad | MIT | Indirectly, through unslop-anything: the fix-cost ladder behind "take the cheapest fix that solves the cause" |

The ideas from heydamir/unslop were adapted and rewritten in new words for this skill. Damir Sokolovsky does not endorse uuu.

Copyright notices for these projects are in [NOTICE.md](NOTICE.md).

## License

[MIT](LICENSE)
