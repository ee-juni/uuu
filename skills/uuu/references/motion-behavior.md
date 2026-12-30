# Behavior, states and motion (B1 to B9)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series.

## B1. The full row opens it

**Tell:** only a small "View" link, or only the picture, is clickable.
**Fix:** the whole row or card opens the item. Controls inside keep working on their own. Use one real link stretched over the row, so opening in a new tab, the keyboard and screen readers all work.

Before:

```html
<li>Cabin by the lake <a href="/cabins/3">View</a> <button>Save</button></li>
```

After:

```html
<li class="row">
  <a class="row-link" href="/cabins/3">Cabin by the lake</a>
  <button type="button" aria-label="Save Cabin by the lake">Save</button>
  <span class="chevron" aria-hidden="true">›</span>
</li>
```

```css
.row { position: relative; display: flex; align-items: center; gap: 16px; padding: 12px 16px; }
.row-link { flex: 1; }
.row-link::after { content: ""; position: absolute; inset: 0; }
.row button { position: relative; z-index: 1; }
```

Do not wrap the row in a link that contains a button. That is invalid HTML and breaks the inner control.

**Leave it when:** the row has nothing to open, or people need to select its text, as in a log. A row with a checkbox for bulk selection keeps the checkbox separate.
**Source:** rule 8 (Part 1).

## B2. Rows answer the pointer

**Tell:** clickable rows that look the same with the pointer on them.
**Fix:** a quiet fill across the full row, only for devices that hover, plus a pressed state for touch and a focus state for the keyboard.

Before:

```css
.row-link:hover { text-decoration: underline; }
```

After:

```css
@media (hover: hover) {
  .row:hover { background: var(--surface-quiet); }
}
.row:active { background: var(--surface-pressed); }
.row:has(.row-link:focus-visible) { outline: 2px solid var(--focus); outline-offset: -2px; }
```

**Leave it when:** the row is not clickable. A hover fill on a static row promises something that does not happen.
**Source:** rule 25 (Part 3).

## B3. Never nest dialogs

**Tell:** a dialog opens a dialog, and the last one asks "Discard this group?".
**Fix:** do the sub-step in place, inside the first dialog: an inline field, a menu, an expanding panel. For risky actions prefer undo, or press and hold, over "Are you sure?".

Before:

```jsx
<Dialog title="Edit member">
  <Button onClick={openNewGroupDialog}>New group</Button>
</Dialog>
```

After:

```jsx
<Dialog title="Edit member">
  <GroupSelect value={group} onChange={setGroup} />
  {group === "new" && <TextField label="Group name" autoFocus />}
</Dialog>
```

Undo in place of a confirmation:

```js
function archiveClass(klass) {
  hideRow(klass.id);
  const commit = setTimeout(() => api.archive(klass.id), 8000);
  toast(`${klass.name} archived`, { action: "Undo", onAction: () => { clearTimeout(commit); showRow(klass.id); } });
}
```

A delayed commit is lost if the tab closes first. If the server can restore the item, archive at once and let Undo call restore.

**Leave it when:** the action cannot be undone and matters: paying, deleting forever, sending to many people. One plain confirmation that states the consequence is right (M10). One, never a chain.
**Source:** rule 3 (Part 1).

## B4. Nothing jumps

**Tell:** an image, a banner or a validation message arrives and pushes the content under the pointer.
**Fix:** reserve the final size of what is sure to come. Take no space at all for what may never come, and place it where it moves nothing, or let it grow only after the person acts.

Before:

```html
<img src="/cabins/3.jpg" alt="Cabin by the lake">
```

After:

```html
<img src="/cabins/3.jpg" alt="Cabin by the lake" width="1600" height="1067">
```

```css
img { max-width: 100%; height: auto; }
.map-embed { aspect-ratio: 16 / 9; }
```

Also check states that change size by accident: a border that appears on hover, a label that turns bold when selected, a button that shrinks when its text becomes a spinner.

**Leave it when:** the person asked for the growth, for example by opening a section.
**Source:** rule 7 (Part 1).

## B5. One skeleton, then the truth

**Tell:** a spinner, then gray cards, then bars, then a table. Or "Nothing here yet" flashes before the data arrives. Or a failed request looks like an empty list.
**Fix:** a single skeleton that matches the final layout, replaced once by the data. An empty state may appear only after a load has finished and succeeded. Three situations look alike in code and need three different screens:

| Situation | Say | Offer |
| --- | --- | --- |
| First time, nothing exists yet | What will appear here, in one line: "Invoices you send will show up here" | The action that creates the first one: Create invoice |
| Filter or search matches nothing | What was searched: "No invoices match 'Okafor' in March" | Clear filters |
| The request failed | What failed and what is safe: "Could not load invoices. Nothing was changed." | Try again |

Before:

```jsx
if (loading) return <Spinner />;
if (!invoices?.length) return <p>No invoices</p>;
return <InvoiceTable invoices={invoices} />;
```

A failed fetch leaves `invoices` undefined, so the old code tells the user they have none.

After:

```jsx
switch (request.status) {
  case "loading":
    return <InvoiceTableSkeleton rows={8} />;
  case "failed":
    return <LoadFailed what="invoices" onRetry={request.retry} />;
  case "loaded":
    if (request.invoices.length > 0) return <InvoiceTable invoices={request.invoices} />;
    return filters.active
      ? <NoMatches filters={filters} onClear={filters.clear} />
      : <FirstInvoice />;
}
```

The skeleton uses the same columns, row height and header as the table, so nothing moves when the data lands. When refreshing data that is already on the screen, keep showing it.

**Leave it when:** the final shape is unknown, or the wait is a single action. Then one spinner in the button is enough. If the content usually arrives at once, show nothing first.
**Source:** rule 10 (Part 1), better-microcopy, unslop-anything.

## B6. Live means live

**Tell:** a pulsing green dot on a meeting that is next Monday.
**Fix:** show the indicator only while the thing is happening, driven by state that updates, with a word beside it.

Before:

```jsx
<span className="dot animate-pulse" /> {meeting.title}
```

After:

```jsx
{meeting.title}
{meeting.isInProgress ? <span className="live">Live now</span> : <time dateTime={meeting.startsAt}>{formatStart(meeting)}</time>}
```

**Leave it when:** it reflects real state: a recording in progress, a call, a monitored service. Then check that it turns off.
**Source:** rule 13 (Part 2).

## B7. No toast for the obvious

**Tell:** flip a switch, and "Success! Setting updated successfully" slides in. Flip two, and they stack.
**Fix:** the switch that moved is the message. Remove the toast. If the save fails, put the switch back and say so beside it.

Before:

```js
await saveSetting("laneReminders", on);
toast.success("Success! Setting updated successfully");
```

After:

```js
setLaneReminders(on);
try {
  await saveSetting("laneReminders", on);
} catch {
  setLaneReminders(!on);
  setRowError("laneReminders", "Not saved. Check your connection and try again.");
}
```

**Leave it when:** the result is out of sight ("Export ready"), it can be undone ("Class archived", Undo), or it failed. An error the person has to act on belongs next to the thing that failed, not in a toast that leaves. Screen reader users still need to hear changes they cannot see. A native switch announces its own state.
**Source:** rule 32 (Part 4).

## B8. Stop fading everything in

**Tell:** each section starts invisible and slides up on scroll. Fast scrollers, printouts and failed scripts get a blank page.
**Fix:** show content at once. Keep motion for something the person just did: a menu opening from its button, a row leaving when archived.

Before:

```jsx
<motion.section initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}>
```

After:

```jsx
<section>
```

```css
.menu { transition: opacity 120ms ease-out, transform 120ms ease-out; }
@media (prefers-reduced-motion: reduce) {
  .menu { transition: none; }
}
```

Name the properties you animate. `transition: all` animates things you did not mean to.

**Reduced motion is conditional.** If the page has any animation or transition, including a spinner or smooth scrolling, `prefers-reduced-motion` is required. If it has none, there is nothing to reduce: do not add an empty media query, and do not report its absence.

**Leave it when:** the motion explains a change the person caused, or motion is the work itself on an Experience page. Then content still has to be visible without scripts, and reduced motion still has to be respected.
**Source:** rule 38 (Part 4).

## B9. Filters, sort, tabs and ID search live in the URL

**Tell:** filter a list, reload, and the filter is gone. A shared link opens the unfiltered page. Back leaves the page entirely.
**Fix:** the URL holds the state. Read it on load, write it on change, and handle Back. Use the router's own search-parameter API when the project has one.

| State | In the URL |
| --- | --- |
| Filter, sort, tab, page | Yes |
| Search by a non-private identifier: event ID, order ID, SKU | Yes |
| Free-text search that may hold a name, email, phone number, address or health detail | **Never.** Keep it in the page, and in `sessionStorage` if it has to survive a reload |
| One box that takes both | Only when the text matches the identifier's format |

A URL ends up in history, server logs, referrers and shared screenshots.

Before:

```js
let filters = { dogs: "", max: "" };
```

After:

```js
const FILTER_KEYS = ["dogs", "max", "tab", "booking"];
const isBookingId = (text) => /^BK-\d{4,}$/.test(text);

function readFilters() {
  const params = new URLSearchParams(location.search);
  return Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? ""]));
}

function writeFilter(key, value, { replace = false } = {}) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  history[replace ? "replaceState" : "pushState"](null, "", url);
  render(readFilters());
}

function search(text) {
  writeFilter("booking", isBookingId(text) ? text : "", { replace: true });
  showMatches(text); // a guest's name filters the list and never reaches the URL
}

addEventListener("popstate", () => render(readFilters()));
render(readFilters());
```

Use `replace: true` while someone types in a search box, so Back does not step through each letter. Values from the URL are user input: check them against the allowed set before use.

Test: filter, reload, copy the link to a private window, press Back twice.

**Leave it when:** the product has no URLs. A native app restores the view the person left. A private free-text query that is lost on reload is correct, not a finding.
**Source:** rule 43 (Part 5).
