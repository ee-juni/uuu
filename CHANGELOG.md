# Changelog

## 2.2.0

- L6 and `references/build.md` name the half-and-half hero as a generated template: copy and buttons on the left, a boxed picture on the right, a strip of figures along the bottom. Landing pages were the least covered surface.
- `references/build.md` says that news fronts, blogs, docs, search, directories and small tools open on their content or workspace, with no marketing hero.
- Hue and typeface come from an object, material or place, never from a mood word in the brief (C2, T2, `references/build.md`). The reason is sameness: unrelated products were getting the same colors. T2 used to start from character words. It now starts from real lettering and uses the words as a check.
- New tells: a headline split into an italic second line (T5), a monospace face loaded only for prices, counts or timers (T2, T3), decorative labels of any shape (K2), and scroll cues and turned edge text (K11). `references/ai-tells.md` has a search for the split headline, the labels, and the cues and edge text.
- The audit and the one verify round scroll to the end of the page at real window height, on desktop and phone. The one-round limit is unchanged.
- `scripts/lint.mjs` has three new checks: `section-buttons` (K1, more than one filled button in a section below the fold), `headline-split` (T5) and `scroll-cue` (K11). The 13 checks from 2.1 keep their IDs, order and results. Totals can rise because there are more checks, so compare versions with one copy of the script, or on the shared IDs.
- The ideas above come from google-gemini/demolab (Apache-2.0), rewritten in new words.
- M1 also covers values and statuses: each one shows in one section of a screen, and again only where someone is about to commit to it, such as beside a pay button.
- K11 also covers long lists that only support a screen: a summary line computed from all the records, a few rows, and a way to reach the rest. The list a screen exists for is not shortened.
- The M1 and K11 additions come from [a post by Grant Evans](https://x.com/gwevans6/status/2138319284417810651), rewritten in new words. Both are in `references/build.md` and `references/review-checklist.md`.

### Evaluation

A small test compared 2.2 with 2.1 on 12 pages: 4 against 4 landing pages, and 2 against 2 dashboards. One blind judge, from the same model family as the model that built the pages, scored them. The M1 and K11 additions from the Grant Evans post were written after this test and have not been measured.

- No difference was statistically significant. The averages favored 2.2 on the blind "looks AI-made" score (2.67 against 3.50, lower is better, p = 0.14) and on the 24-point rubric (22.2 against 21.0, p = 0.08).
- The 13 lint checks from 2.1 gave 0.50 flags per page against 0.67 (p = 1.00). The 3 new checks found nothing in either version, so this test does not show that they help.
- Most of the new tells did not appear in either version. The half-and-half hero appeared on 1 of 4 landing pages with 2.1 and on none with 2.2.
- Quality below the first screen was level overall (3.17 out of 4 for both). On the dashboards 2.2 was lower, 2.5 against 3.0.
- Pages still look alike. All 8 landing pages, from both versions, had a yellow hero and a dark green accent. Overpass was the typeface on 2 of 4 pages with 2.1 and 4 of 4 with 2.2.
- Cost per page was about the same, $2.19 against $2.18.
- Limits: a small sample, one blind judge from the same model family as the generator, single-file HTML only, and no arm without a skill.

## 2.1.0

- Truth rules in `references/build.md`: summary and diagnostic sentences are computed from the records at runtime and must match them; retrying a non-retryable error such as a 401 or 422 fails again until the cause is fixed; the sample-data notice stays visible in error, empty and loading states; no cause is stated that the data does not support. Verify now reads each summary sentence against the data.
- `references/build.md` no longer contains copyable examples. A customer name from an example had been copied into a generated page. Examples are now placeholders, and the example hue is a placeholder that is invalid CSS until it is set.
- `scripts/lint.mjs` has a `--quiet` option that prints only the flags and one line of counts. The skill runs it once after the batched fix and once at verify.

## 2.0.0

Not published on its own. Its changes ship together with 2.1.0.

- New `references/build.md`: when building a new screen, the agent reads only this file. The other references are for auditing or restyling an existing screen.
- One round: audit once, fix in one batch, verify once. Another round only for a blocker.
- Chart color rules, and a rule that uuu decides color when another skill is active too.
- Operate screens show at least 5 full rows of the main list at 1440×900.
- A fourth generated look to avoid: blue-gray bars with a single red.
- B9 keeps private free text out of the URL. B8 asks for `prefers-reduced-motion` only when the page has motion.
- A brief for handing the build to a sub-agent.
- New `scripts/lint.mjs`, which measures a rendered page in a browser.

## 1.0.0

- First release: the 52-item checklist, eight reference files, and install through `npx skills add ee-juni/uuu` or as a Claude Code plugin.
