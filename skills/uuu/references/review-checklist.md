# Review checklist, score and report

- [Rounds](#rounds)
- [Coverage before you score](#coverage-before-you-score)
- [Three people walk through it](#three-people-walk-through-it)
- [Score out of 24](#score-out-of-24)
- [Blockers](#blockers)
- [Regression check](#regression-check)
- [Report template](#report-template)

## Rounds

**Audit once, fix in one batch, verify once.** Collect every finding before the first edit, so one batch can cover them all.

- Go another round only if Verify finds a [blocker](#blockers). Fix that blocker and check that one thing.
- Anything else Verify turns up goes under Left alone, with "found in verify, not a blocker" and the fix you would make. Then stop.
- Do not add widths, themes or states during Verify that the audit did not have.

## Coverage before you score

Mark each cell seen, or list it under Not checked. Never mark a cell from memory of the code.

| | Look at |
| --- | --- |
| Widths | 375, 768 and 1280 for the web. Operate screens also at 1440×900, for the [first-screen budget](layout-spacing.md#first-screen-budget-operate). 320 for overflow only, checked by `scripts/lint.mjs`. The real device sizes for native apps. If analytics or the user name other sizes, such as 1920, use those |
| Below the first screen | Scroll to the end one screen at a time, on desktop and on a phone, with the window at the device's real height. Full-page captures stretch tall sections and hide what a fixed header covers, so they do not count. Look for two things: rows of three matching cards repeating once the first screen is over, and page content showing through or stuck under a sticky header |
| Sections of one screen | The same value or status shown in more than one of them (M1). A long list that only supports the screen, shown in full or cut short with no way to the rest (K11) |
| Themes | Light and dark, if the product has both |
| Text | 200% zoom on the web, the largest text setting on native |
| Data | None yet, one item, many items, a very long name, a missing optional field, a large number, a negative number |
| States | Loading, filtered to nothing, failed load, failed save, form error, disabled, hover, focus, pressed, selected |
| Across screens | The main screens side by side at one width |

To reach a hard state, throttle or block the request in the browser's network panel, change the fixture, or stub the response. Do not write test data into production.

## Three people walk through it

Name the one or two tasks people come for. Do each task three times, before running any search from [ai-tells.md](ai-tells.md), so the rule list does not become the review. Write down where each person slows down.

| Person | How to walk it | Watch for |
| --- | --- | --- |
| Newcomer | First visit, no data, knows nothing about the product. Read only what is on the screen | Can they say what this is and what to do first? Unknown words (M8), slogans (M2), empty first screen (B5), no anchor (L6) |
| Person in a hurry | Has done it a hundred times. One thumb on a phone, or keyboard only on a desktop. Count the taps or keys | Controls that moved (L9, K4), small targets (B1), dialogs in the way (B3), toasts over controls (B7), filters lost on Back (B9), waiting for fades (B8) |
| Screen reader user, or largest text | Tab through the page. Read the accessibility tree or use a real screen reader. Then set text to the largest size | Controls with no name (K12), focus that disappears, order that jumps, meaning carried by color only (C3), text that clips or squeezes (T6), errors not tied to their field (M7) |

A walk through the accessibility tree is not a screen reader test. Say which one you did.

## Score out of 24

Six dimensions, 0 to 4 each. Every score needs a reason: the worst thing found, or what earned the 4. Use 1 and 3 for in between.

| Dimension | 0 | 2 | 4 | Rules |
| --- | --- | --- | --- | --- |
| Task | The main task is blocked or interrupted | It works, with detours or competing actions | Direct, controls where people expect them | K1, K4, K11, L6, L9, B1, B3, first-screen budget |
| Truth | Errors shown as empty, invented numbers or promises | Mostly true, some vague errors or hidden consequences | Every number, state and label is real and specific | M5, M6, M7, M8, M10, B6, K8, K9 |
| States | Only the happy path exists | Most states exist, some jump or look unrelated | Every state is designed, stable and reachable | B2, B4, B5, B7, B8, B9, L8 |
| Access | Unusable by keyboard, screen reader or with large text | Usable with gaps | Named, ordered, visible focus, enough contrast, scales | K12, C3, T6, M7 |
| System | Each screen looks like another product | One system with visible drift | One rail, one scale, one component per job, measured | T1, T3, T4, L1, L2, L3, L4, L5, K2, K3, C5 |
| Specificity | Could be any product, generated tells throughout | Clean, but still a template | Built from this product's content, words and look | T2, T5, T7, C1, C2, C4, L7, K5, K6, K7, K10, M1, M2, M3, M4, M9 |

| Total | Verdict |
| --- | --- |
| 21 to 24 | Ready. Small polish at most |
| 16 to 20 | Close. Fix the weakest dimension |
| 11 to 15 | Needs work across the screen |
| 0 to 10 | Start with the task and the truth, then look at style |

- Judge by the surface mode. A dense Operate screen does not lose points for missing a hero image, and a landing page does not lose points for being less dense.
- Put `~` before a score you estimated from code. If you have no basis at all, write `n/a` and give the total out of what you did score, such as 15/20. The bands do not apply then, so state the verdict in words.
- A blocker makes the verdict "not ready", whatever the total.
- The score is a judgment, and two reviewers will not land on the same number. Act on the findings.
- Do not score performance unless you profiled it. Write "Performance: not profiled".

## Blockers

One of these is enough for "not ready":

- a control that assistive technology cannot name, or that shows nothing when focused
- something a pointer can do and a keyboard cannot
- text or controls clipped on a 320px screen, when zoomed to 200%, or with text at its largest
- a state that only its color distinguishes
- deleting, paying or sending with no undo and no word about the consequence
- an error with no way out
- a load that failed but looks empty, or a success message for something that did not happen
- an invented number, quote, customer or policy presented as real

## Regression check

Cleaning up must not lose anything. Take an inventory before the first edit and compare after the last.

From the running page, once per screen and state:

```js
(function wiring() {
  const nameOf = (el) => (
    el.getAttribute("aria-label")
    || (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim()
    || el.labels?.[0]?.innerText
    || el.innerText
    || el.querySelector?.("img[alt]")?.alt
    || el.title
    || ""
  ).trim().replace(/\s+/g, " ");
  const list = (selector, describe) => [...document.querySelectorAll(selector)].map(describe).sort();
  const links = list("a[href]", (el) => `${el.getAttribute("href")} | ${nameOf(el)}`);
  const fields = list("input:not([type=hidden]),select,textarea", (el) => `${el.name || el.id} | ${el.type} | ${nameOf(el)}`);
  const buttons = list("button,[role=button],[role=switch],[role=tab]", (el) => nameOf(el) || `UNNAMED ${el.outerHTML.slice(0, 80)}`);
  return JSON.stringify({ path: location.pathname, links, fields, buttons }, null, 2);
})();
```

`nameOf` approximates the accessible name. For a final answer read the browser's accessibility panel.

From the source, for handlers, test hooks and routes that the page cannot show:

```sh
grep -rhoE '(on[A-Z][A-Za-z]+|@[a-z]+|v-on:[a-z]+)=|addEventListener\(["'\''][a-z]+|data-testid="[^"]+"|href="[^"]+"|name="[^"]+"' src | sort | uniq -c > wiring-before.txt
```

Run it again after the edits into `wiring-after.txt`, then `diff wiring-before.txt wiring-after.txt`. Keep both files outside the repository.

Every line that went missing is either restored, or listed in the report with the reason. Expected differences: a button renamed under M5, a duplicate link merged under B1. Not acceptable without asking: a lost link, field, handler, route or accessible name.

Then:

- [ ] Same widths, themes and states as the audit, looked at again, once
- [ ] Scrolled to the end at real window height, desktop and phone: sections take their form from their content instead of repeating three-card rows, and a sticky or fixed header stays readable and separate from what passes under it. This belongs to the one verify round and does not open another
- [ ] `node <skill folder>/scripts/lint.mjs <file or URL> --mode <mode>` run again. Each flag left is a blocker to fix, or is explained under Left alone
- [ ] [Audit snippet](layout-spacing.md#audit-snippet) run again, near misses gone or explained
- [ ] Every changed control used once with a pointer and once with a keyboard
- [ ] Every link opened, every form submitted with good and bad input
- [ ] Reload, Back and a shared link tested where B9 applies: filter, sort, tab and ID search survive, and no private free text reaches the URL
- [ ] `prefers-reduced-motion` handled if the page has any animation or transition. A page with no motion needs no rule (B8)
- [ ] On Operate screens, five full rows at 1440×900, and every summary count leads to its items or states its scope
- [ ] The project's own lint, type check, build and tests run, with the result written down
- [ ] Code that only served deleted UI removed as well
- [ ] New copy checked against what the code does
- [ ] Each value and status shows in one section per screen, or again only where someone is about to commit to it. Wherever a copy was removed, the one that stayed is still correct and complete (M1)
- [ ] Each shortened side list opened in full: no row is missing, and its summary line matches all the records. The list a screen exists for is not shortened (K11)
- [ ] The four generated looks in [color.md](color.md) checked, so one template did not replace another, and the detail only this product would have is information or structure, not an accent color

## Report template

Copy, fill in, and delete empty sections, except Not checked. Keep findings to one line each. Report one root cause once, with a count. If the screen was healthy, say so and stop. Padding a report with made-up problems is slop too.

```text
UI review: <product, screens>
Mode: <Persuade | Operate | Read | Experience, per screen>
Looked at: <running app or code only; widths; themes; states>
Verdict: <one plain sentence naming the worst thing, or "ready">
Score: <n>/24   before <n>, after <n>
  Task <n>        <reason>
  Truth <n>       <reason>
  States <n>      <reason>
  Access <n>      <reason>
  System <n>      <reason>
  Specificity <n> <reason>
Performance: <not profiled, or what was measured and how>

Blockers
- <screen, file:line> <what is wrong, who it stops>

Fixed
- <screen, file:line> [rule ID] <what was wrong> -> <what it is now>

Copy changed
- <file:line> "<old>" -> "<new>"

Left alone
- <what> because <the user chose it | it carries meaning | brand | found in verify, not a blocker>

Ask first
- <what> -> <proposed change, and what it would change for people>

Not checked
- <devices, states, browsers, assistive technology you could not reach>
```

For a review with no edits, replace Fixed with Found, sort it worst first, and add the fix after the arrow.
