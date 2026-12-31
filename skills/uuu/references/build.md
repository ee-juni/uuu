# Building a new screen

Everything a new screen needs, in one file. `SKILL.md` lists all 52 rules by ID. This file details the ones that new screens break most. Open one other reference only when a specific case blocks you, such as brand logo buttons (K9) or nested dialogs (B3), and read only that rule.

## 1. Before any code

1. **Mode.** Persuade, Operate, Read or Experience. Name it for each screen.
2. **Five-line direction.** What it does and for whom. Where and how it is used. Two or three concrete words for its character. The one place that gets color and care. One small detail only this product would have.
3. **Things, not moods, choose the hue and the typeface.** "Handmade", "warm", "craft", "artisanal" and "food" all lead to the same cream page, terracotta button and display serif. Write two more lines: `hue: from <object, material or place in the subject's world>` and `typeface: from <sign, label or equipment lettering in that world>`. If either line holds an adjective instead of a thing, look again (C2, T2).
4. **The detail in line 5 is information or structure, never a color.** Good: a line computed from the rows says where the problem sits (`<top entity>: <n> of <total> failures`), a row shows the metric this trade reads first, a shortcut skips the step people repeat all day. Not good: a teal accent.
5. **Real content first.** Headings, labels, one normal row, one very long row, the empty state, the error. Mark what you do not know as a placeholder. Label sample data as sample data, in every state (M6, [Truth](#8-truth)).
6. **Three real apps** that do this job. Follow the placement they share (L9). If you worked from memory, say so.

## 2. What each mode must have

| Mode | Must have | Leave out |
| --- | --- | --- |
| **Persuade** | One real visual and one action, both visible without scrolling, and one of headline or visual clearly in the lead (L6). A headline that says what it does for whom (M2), with a sentence or two of support. Proof with a source (M6) | Eyebrows, three equal feature cards, invented stats. The half-and-half hero: headline, long paragraph, button and text link on the left, a boxed picture on the right, a strip of figures or specs along the bottom |
| **Operate** | Opens on the workspace itself. That includes search, directories and small utility tools: the query box, the entries or the tool come first. The main list within the [first-screen budget](#4-operate-first-screen-budget). Rows that open (B1). Filters in the URL (B9). Four states: loading, empty, no match, failed (B5) | Greetings (M9), KPI tiles nobody acts on (K11), a hero |
| **Read** | Opens on the content itself: a news front on its stories, a blog on its posts, docs on the text or the index. Text at 60 to 75 characters per line, clear wayfinding, a visible current place | A marketing hero above the content, side content that competes, cards around paragraphs |
| **Experience** | The work first, quiet controls, content visible without scripts | Effects on the controls, motion that hides content |

## 3. Tokens, set once

```css
:root {
  /* T1: three or four sizes. Pick one value per role, then separate the rest by weight and color. */
  --text-small: 0.8125rem;  /* 12 to 13px in dense apps, 14px elsewhere */
  --text-body: 0.9375rem;   /* 14 to 16px, 16 to 18px in Read */
  --text-title: 1.25rem;    /* 18 to 24px */
  --text-figure: 1.75rem;   /* 26 to 32px: page title, key number. Persuade may add one display size */

  /* L3: 4, 8, 12, 16, 24, 32. Small joins, middle separates, large splits groups. */

  /* C2, C3: neutrals lean toward a hue from the product's world. Name the source of the hue. */
  --hue: <hue>;             /* a number from 0 to 360. Until you set it, every color that uses it fails */
  --page: oklch(98% 0.004 var(--hue));
  --surface-quiet: oklch(95% 0.006 var(--hue));
  --hairline: oklch(88% 0.008 var(--hue));
  --data: oklch(52% 0.03 var(--hue));            /* single-series chart marks */
  --text-secondary: oklch(45% 0.015 var(--hue));
  --text: oklch(22% 0.015 var(--hue));
  --action: var(--text);    /* or the brand color */
  --attention: oklch(48% 0.1 70);
  --problem: oklch(48% 0.18 27);

  /* L4: inner radius = max(0, outer - padding). Add the border width if there is one. */
  --radius: 12px;
  --pad: 8px;
  --radius-inner: max(0px, var(--radius) - var(--pad));
}
input, select, textarea { font-size: var(--text-body); }
@media (pointer: coarse) { input, select, textarea { font-size: max(1rem, 16px); } }
:focus-visible { outline: 2px solid var(--action); outline-offset: 2px; }
```

- These are starting points, not a look. The project's own tokens and the brand win.
- `--hue` and the typeface come from the two lines you wrote in [section 1](#1-before-any-code). If you would have picked the same hue or face for an unrelated product, it is a habit, not a choice: go back to the object.
- Prices, counts and timers use the body font with `tabular-nums`. A monospace face is for code, technical docs and terminals (T3).
- Text needs 4.5:1, large text and meaningful icons 3:1. Dark mode gets its own values, not an inversion.
- One page container owns the width and side margins on every page (L2). Edges in a column differ by 0px (L1).

## 4. Operate first-screen budget

At 1440×900 the main list or table shows **at least 5 full rows** without scrolling. So the first row starts no lower than `900 - 5 × row height`: 660px with 48px rows, 620px with 56px rows. One split that fits 48px rows:

| Header | Title | KPI strip | Chart with heading | Filters | Table head | Gaps | First row at |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 48 | 40 | 80 | 216 | 40 | 36 | 5 × 24 | 580 |

- Too few rows? Compress in this order: header, then KPI strip, then chart height. Never shrink the text or the row's click area to get there.
- Every summary number leads to its items. `<n> failed` is a link that filters the list to exactly those items.
- If the list holds only a sample or a shorter period, say so next to the count: `Showing <rows listed> of <all rows>. <failures listed> of <all failures> failures are listed`, with a way to the rest.

## 5. Color and charts

- **Neutral by default (C3).** One job per hue: selected, urgent, wrong, action due. Always with a word or shape beside it.
- **Color is the data only when it separates two or more categories.** One series, such as total volume, uses `--data`. Only the problem series gets `--problem`.
- **Rare failures get their own track or scale** under the volume, on the same time axis. A handful of failures on a scale of hundreds cannot be seen.
- **Never join separate buckets with a line.** Hourly counts are bars or dots. Lines are for a value that exists between the points, such as temperature.
- **Never count unfinished as done.** Retrying, pending and in progress get their own series and label, or stay out of the success rate.
- **Another skill is active too**, such as `dataviz` or a chart library? It decides chart form, geometry and accessibility. This file decides color. Never copy a skill's sample palette or default blue. What the user or brand chose still beats both.
- **No glows, gradients, gradient text, glass or colored shadows (C1).** No stock purple, and no cream with terracotta and serif (C2).
- **Four generated looks to avoid:** purple glow, beige serif, white cards with one blue accent, and blue-gray bars with a single red. The color rules above lead straight to the fourth, so line 5 of the direction has to carry the identity.

## 6. The rules new screens break most

| Rule | Do |
| --- | --- |
| K1 | One filled button per view. The rest are quiet |
| K2 | Normal states are plain text. Only exceptions get a badge: "Delivered" is text, "Failed" is a badge. No tags that only decorate, round or square, on images, above headings or in cards |
| K5, K6, K7 | One icon set at one size and stroke. No emoji, no sparkles, no arrows on button labels |
| K11 | A last pass that only deletes. Who would miss it, and what could they no longer do? "Scroll" cues and text turned sideways along the edge go too |
| K11, long side lists | A list that only supports the screen gets one summary line computed from all its records, a few rows, and a control or link that reaches every other row. Never shorten the list people came for |
| K12 | Real `<button>` and `<a href>`, visible focus, a name on every control |
| T3 | Numeric columns and their headers right-aligned, `font-variant-numeric: tabular-nums`, same decimals. IDs and status codes are names and align with text |
| T4 | One formatter each for dates, money and units. State the time zone once |
| T5 | A headline stays whole: no forced break into an italic second line |
| T7 | No `·`, `•` or `\|` between facts. Use columns or lines |
| M1, M3, M4 | No helper text that repeats the label, no hype words, no eyebrow above a heading. A value or status shows in one section of the screen, not several. Repeat it only where someone is about to commit, such as beside the pay button |
| M5, M7 | Buttons say verb plus object. Errors give the cause and the way out |
| C4, C5 | No colored left stripes, no boxes in boxes, at most one hairline between groups |
| B2, B4 | Clickable rows show a quiet full-row hover. Reserve sizes so nothing jumps |

## 7. State and motion

- **B9. In the URL:** filter, sort, tab, and search by a non-private identifier such as an event or order ID. **Never in the URL:** free text that may hold a name, email or other private detail. For a box that takes both, write the query only when it matches the ID format. Read the URL on load, check values against the allowed set, handle Back, and use `replaceState` while someone types.

```js
const ALLOWED = { status: ["delivered", "retrying", "failed"], sort: ["newest", "slowest"] };
const isEventId = (text) => /^evt_\w+$/.test(text);

function readView() {
  const params = new URLSearchParams(location.search);
  const view = { status: "", sort: "newest", event: params.get("event") ?? "" };
  for (const key in ALLOWED) if (ALLOWED[key].includes(params.get(key))) view[key] = params.get(key);
  return view;
}

function writeView(key, value, { typing = false } = {}) {
  const url = new URL(location.href);
  if (value && (key !== "event" || isEventId(value))) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  history[typing ? "replaceState" : "pushState"](null, "", url);
}

addEventListener("popstate", () => render(readView()));
render(readView());
```

- **B5.** Loading is one skeleton shaped like the content. "Nothing yet", "no match" with Clear filters, and "could not load" with Try again are three different screens.
- **B8.** Content shows at once. Motion only answers an action. If the page has any animation or transition, add a `prefers-reduced-motion: reduce` rule. If it has none, add nothing.

## 8. Truth

- **Compute every finding.** A sentence that names a top entity, a count, a period, "all" or "since" is built from the records at runtime, never typed as a fixed string. It must match the rows it describes. If one matching row disagrees, say "mostly" or `<n> of <total>`.
- **Never state a cause the data does not support.** Most failures sharing one endpoint shows where they are, not why. Name a cause only when the records carry it, such as the same error code on those rows.
- **An action's result fits its stated cause.** Retrying a non-retryable error (4xx such as 401 or 422) fails again until the cause is fixed. Show that failure, and never pretend success. Only transient failures (5xx, timeouts, network) may succeed on retry.
- **The sample-data notice stays visible in every state:** loaded, loading, empty, no match and error. Put it outside the part of the page that the states replace. It covers invented request IDs, error codes and timestamps too, so never present those as real.

## 9. Check once, fix once, verify once

1. **Audit once.** Look at 375, 768 and 1280, plus 1440×900 for Operate. Use the main task once with a pointer and once with a keyboard, and open every state. Cover the logo: could it be any product?
   - **Then scroll to the end**, one screen at a time, on a desktop window and a phone at their real height. A full-page capture does not count: it hides what a fixed header covers.
   - Below the first screen, the page must not turn into one row of three matching cards after another. Give each section the form its content needs, such as a table for a comparison or a list for steps.
   - A sticky or fixed header keeps a solid surface or a clear edge, and nothing shows through it or stops underneath it.
2. **Fix in one batch**, deletions first. Then run `node <skill folder>/scripts/lint.mjs <file or URL> --mode <mode> --quiet` once. It prints only the flags and one line of counts, and checks 320px for overflow. A flag is a lead: some have a good reason to stay. Fix the others together.
3. **Verify once.** Run the same command a second and last time, and look at what changed.
   - Do not run lint after each edit, and do not run it again through `grep` or `tail` to read the result.
   - **Read each summary or diagnostic sentence** and check it against the data and against what the actions do ([Truth](#8-truth)).
   - Go another round only for a [blocker](review-checklist.md#blockers). List everything else under Left alone, with the reason, and stop.

## 10. When delegating the build

A sub-agent has not read this skill. Put these in the brief as text, not as a link: (1) the mode, (2) the five-line direction, (3) the color and chart rules with the precedence line, (4) the first-screen budget, (5) the B9 rule, including what stays out of the URL, (6) the four truth rules. Require it to run `scripts/lint.mjs --quiet` and return the output, then run it once yourself.
