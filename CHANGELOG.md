# Changelog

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
