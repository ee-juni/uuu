# uuu

uuu (ultimate UI unslop) is a skill for coding agents. It finds and fixes the habits that make an interface look generated: decoration with no meaning, text nobody needs, edges that almost line up, screens that do not match, and states nobody opened.

It covers web apps, landing pages, dashboards, forms, mobile apps, mockups and UI copy. The skill is Markdown only and has no dependencies.

## Install

With the [skills CLI](https://github.com/vercel-labs/skills), for Claude Code, Codex, Cursor and other agents:

```bash
npx skills add ee-juni/uuu
```

This installs into the current project. Add `-g` to install for your user account.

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

## Checklist

The 52 items have IDs, so a report can point to the exact rule. Each has a fix and a case where the rule does not apply.

| Group | IDs | Covers |
| --- | --- | --- |
| [Words](skills/uuu/references/microcopy.md) | M1-M10 | Helper text, headings, hype, button labels, errors, invented claims |
| [Color and surface](skills/uuu/references/color.md) | C1-C5 | Gradients, default palettes, color with meaning, stripes, nested boxes |
| [Components and icons](skills/uuu/references/components-states.md) | K1-K12 | Primary buttons, badges, icons, photos, logos, accessible controls |
| [Layout and spacing](skills/uuu/references/layout-spacing.md) | L1-L9 | Alignment, page width, spacing scale, nested corners, consistency |
| [Type and formats](skills/uuu/references/typography.md) | T1-T7 | Font sizes, typeface, number columns, dates, punctuation |
| [Behavior and states](skills/uuu/references/motion-behavior.md) | B1-B9 | Clickable rows, dialogs, loading, toasts, motion, filters in the URL |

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
