# Layout, spacing and alignment (L1 to L9)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series.

Measure before you move anything. The [audit snippet](#audit-snippet) at the end lists near-miss edges, phantom gaps and mismatched corners from the live page. Operate screens also have a [first-screen budget](#first-screen-budget-operate).

## L1. Zero-pixel alignment

**Tell:** titles, labels, fields and buttons whose edges are 1 to 8px apart. People feel it before they can name it.
**Fix:** one left edge and one right edge per column, with zero difference, measured with `getBoundingClientRect`. Fix the cause, not the symptom. Look for:

- a wrapper with nothing in it that a flex or grid `gap` still spaces
- padding from two parents adding up
- a `min-height` kept for something that is hidden
- a transparent border or icon padding that pushes text inward

Before, two parents both add padding and the heading adds none:

```html
<main class="px-6">
  <h1>Billing</h1>
  <div class="px-2"><label>Card number <input></label></div>
</main>
```

After, the padding lives in one place:

```html
<main class="px-6">
  <h1>Billing</h1>
  <label>Card number <input></label>
</main>
```

Do not correct drift with a negative margin or a `translateX(-3px)`. That hides the second padding and breaks at the next width.

**Leave it when:** the offset is a deliberate optical correction, such as a round icon or a play triangle nudged to look centered, or an indent that shows hierarchy. A ghost button whose label lines up with the text column, so its hover fill sticks out, is also deliberate.
**Source:** rule 30 (Part 3), causes from una/unslop-ui.

## L2. Same width on every page

**Tell:** the content jumps wider or narrower as you move between tabs.
**Fix:** one page container that owns the maximum width and side margins. Every page and tab uses it.

Before:

```html
<main class="max-w-5xl px-6">Overview</main>
<main class="max-w-3xl px-4">Cards</main>
<main class="max-w-6xl px-8">Settings</main>
```

After:

```css
.page { width: 100%; max-width: 72rem; margin-inline: auto; padding-inline: clamp(16px, 4vw, 32px); box-sizing: border-box; }
```

A short form can be narrower inside the page. Its left edge stays on the same rail as the page title.

**Leave it when:** a page is a different surface, such as a full-bleed map, canvas or sign-in screen, or running text is capped for reading (about 60 to 75 characters per line) inside the same container.
**Source:** rule 29 (Part 3).

## L3. Short spacing scale, used to group

**Tell:** one gap used for everything, so you cannot tell which field a label belongs to. Or gaps of 13, 18 and 22px with no reason.
**Fix:** a short scale such as 4, 8, 12, 16, 24, 32. Use three steps of it on a form: the smallest joins a label to its field, the middle one separates fields, the largest separates groups. Equal relationships get equal distances.

Before:

```css
.form > * { margin-bottom: 16px; }
```

After, traveler details and passport details read as two groups:

```css
.field        { display: grid; gap: 8px; }
.group        { display: grid; gap: 16px; }
.form         { display: grid; gap: 32px; }
.group > h2   { margin: 0; }
```

```html
<form class="form">
  <section class="group"><h2>Traveler</h2><label class="field">Full name <input></label></section>
  <section class="group"><h2>Passport</h2><label class="field">Passport number <input></label></section>
</form>
```

**Leave it when:** the list is one flat group, so one gap is right, or an existing design system has its own scale. Use that scale, even if the numbers differ.
**Source:** rule 48 (Part 5), scale from una/unslop-ui and heydamir/unslop.

## L4. Concentric corners

**Tell:** a card with 24px corners holding an image with 4px corners and buttons with 16px.
**Fix:** corners that share one center.

```text
innerRadius = max(0, outerRadius - inset)
```

`inset` is the distance from the outer edge to the inner edge. If the outer box has a border, that is border plus padding.

Before:

```css
.card     { border-radius: 24px; padding: 8px; }
.card img { border-radius: 4px; }
```

After:

```css
.card     { --radius: 24px; --inset: 8px; border-radius: var(--radius); padding: var(--inset); }
.card img { border-radius: max(0px, var(--radius) - var(--inset)); }
```

Every element at that inset gets the same inner radius: image, buttons, footer.

**Leave it when:** the inset is wider than the outer radius. The formula gives 0, and the corners are too far apart to relate, so use one small radius for all inner elements. Pills, circles and avatars keep their own shape.
**Source:** rule 40 (Part 4).

## L5. One app, not several

**Tell:** put the main screens side by side. One title is centered and the next is not, rows are 48px here and 56px there, buttons are pills on one tab and rectangles on the next, one title is "Classes" and the other "My Profile".
**Fix:** decide once and move it into shared components: header position, title size and capitalization, row height, padding, button shape and button position. Fix the component, not the three screens.

Before:

```jsx
<h2 className="text-center text-lg">Classes</h2>
<h1 className="text-left text-2xl">Bookings</h1>
<h1 className="text-left text-3xl font-black">My Profile</h1>
```

After:

```jsx
function Screen({ title, action, children }) {
  return (
    <main className="page">
      <header className="screen-header"><h1>{title}</h1>{action}</header>
      {children}
    </main>
  );
}
```

**Leave it when:** a screen does a different kind of job, such as a player, an editor or a checkout that hides navigation on purpose.
**Source:** rule 31 (Part 4).

## L6. One strong visual anchor

**Tell:** every block has the same size and weight, and the eye has nowhere to land.
**Fix:** one real focal point made from the content: a photo of the place, the map of the route, the chart that answers the question, or the number people came for. One, not four.

Before, an observatory event page: a title, then four equal sections of text.

After: a large photograph of the moon at the top, with the title and "Book a place" under it. Start, end and price open the section below, as plain text.

```html
<article class="event">
  <img src="/media/moon-2027-01-22.jpg" alt="Full moon over the dome" width="1600" height="1200">
  <h1>Full moon night</h1>
  <a class="button-primary" href="/events/full-moon/book">Book a place</a>
</article>
```

Never invent the anchor. If there is no real photo or number, ask for one or leave a marked slot (see K8 in [components-states.md](components-states.md)).

**The half-and-half hero is a template, not an anchor.** On Persuade screens, this is the layout that generators reach for:

```text
Headline                 |
Long paragraph           |   picture or video
[Main action] text link  |   in a box
------------------------ |
figure  figure  figure   |
```

Every part gets half the room, so nothing leads, and unrelated products end up with one page between them. Instead:

- Pick what leads, the headline or the visual, and let it use the full width or height of the first screen.
- Keep the supporting copy to a sentence or two. Move the rest down the page.
- Show one action. A second one waits until the visitor has read enough to need it.
- Drop the strip of figures or specs. One that helps people decide goes lower, next to what it describes, with its source (M6).

**Leave it when:** people scan for one row: dense lists, settings, forms, admin tables. There the best anchor is a clear title and good alignment, and the [first-screen budget](#first-screen-budget-operate) applies instead. Two columns are also fine when both sides work together, such as a form next to the live result it changes.
**Source:** rule 41 (Part 5). The half-and-half hero is from google-gemini/demolab.

## L7. No grid or dot backgrounds

**Tell:** faint graph paper or dots behind a hero or a page.
**Fix:** a plain background. If the page then feels empty, the problem is a missing anchor (L6).

Before:

```css
.hero {
  background-image: linear-gradient(#0001 1px, transparent 1px), linear-gradient(90deg, #0001 1px, transparent 1px);
  background-size: 40px 40px;
}
```

After:

```css
.hero { background: var(--page); }
```

**Leave it when:** the grid is a tool: a drawing canvas, a floor plan editor, a chart, a calendar.
**Source:** rule 37 (Part 4).

## L8. Thin, stable scrollbars

**Tell:** a heavy scrollbar takes its own column, and the content jumps sideways when it appears.
**Fix:** a thin, quiet scrollbar and a reserved gutter where content can grow past the fold.

Before:

```css
.panel { overflow-y: scroll; }
```

After:

```css
html   { scrollbar-gutter: stable; }
.panel { overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--hairline) transparent; scrollbar-gutter: stable; }
```

Check it with scrollbars set to always show. Overlay scrollbars on a Mac or a phone hide this fault.

**Leave it when:** the platform already uses overlay scrollbars, or the area is one where a wide scrollbar is the main way to move, such as a long log viewer. Never hide the scrollbar completely on something that scrolls.
**Source:** rule 15 (Part 2).

## L9. Placement that real apps agree on

**Tell:** the total sits at the top of the checkout and the pay button at the bottom.
**Fix:** look at three shipped apps that do this job. Follow what they share. Be original in the content, not in where the total goes.

Before:

```text
Total $64.00
Address, delivery, payment, items
[Place order]
```

After:

```text
Address, delivery, payment, items
Total   $64.00
[Place order]
```

Name the three apps in the report. If you could not look at real ones, say you worked from memory.

**Leave it when:** the product's own users already know a different placement. Moving a control people use every day needs their owner's agreement, so put it under Ask first.
**Source:** rule 9 (Part 1).

## First-screen budget (Operate)

Not a numbered rule of the series. It makes "the data comes first" something you can measure. Operate screens only.

**Tell:** a tall header, a KPI strip and a large chart, with one row of the list people came for at the bottom edge.
**Fix:** at 1440×900 the main work list or table shows **at least 5 full rows** without scrolling. The first row may start no lower than `900 - 5 × row height`. If fewer fit, compress in this order and stop as soon as five fit:

1. the header: one bar, title and time range on one line, no subtitle
2. the KPI strip: label and number, smaller padding
3. the chart: less height, and its table view behind a disclosure

Never get there by shrinking text, row click areas or the gaps that show grouping.

Before, 56px rows: header 64, title and subtitle 96, KPI strip 120, chart 340, filters and table head 130, gaps. The first row starts at 815px and one row is visible.

After: header 48, title 40, KPI strip 80, chart 216, filters 40, table head 36, five gaps of 24. The first row starts at 580px and five rows fit.

**Every count leads to its items.** A summary number is reachable from the main list: "49 failed" is a link that filters the list to those 49. If the list holds only a sample, a page or a shorter period, say so beside the count and give the way to the rest:

```html
<a href="?status=failed">49 failed</a>
<p>Showing 19 of 1,456 deliveries. 5 of the 49 failures are listed. <a href="/deliveries?status=failed">See all 49</a></p>
```

**Leave it when:** the list has fewer than five items and all of them show, or the main work is not a list: an editor, a map, a form, a single record. On phones there is no row count, but the list still starts before the second screen.

## Audit snippet

Paste into the browser console, or run it through any browser automation the agent has. It reads the page and changes nothing. Pass a selector to narrow it to one card or form.

```js
(function auditLayout(rootSelector = "body") {
  const root = document.querySelector(rootSelector);
  const round = (n) => Math.round(n * 100) / 100;
  const label = (el) => {
    const text = (el.innerText || el.getAttribute("aria-label") || el.alt || "").trim().replace(/\s+/g, " ").slice(0, 24);
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} "${text}"`;
  };
  const isShown = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0; };
  const all = [...root.querySelectorAll("*")];

  const nearMisses = (side) => {
    const edges = new Map();
    for (const el of root.querySelectorAll("h1,h2,h3,h4,p,label,input,select,textarea,button,a,img,table,ul,ol")) {
      if (!isShown(el)) continue;
      if (side === "right" && getComputedStyle(el).display === "inline") continue;
      const at = round(el.getBoundingClientRect()[side]);
      edges.set(at, [...(edges.get(at) ?? []), label(el)]);
    }
    const sorted = [...edges.keys()].sort((a, b) => a - b);
    return sorted.slice(1).flatMap((at, i) => {
      const off = round(at - sorted[i]);
      return off > 0.1 && off <= 8
        ? [{ side, off, a: sorted[i], b: at, aItems: edges.get(sorted[i]).slice(0, 3), bItems: edges.get(at).slice(0, 3) }]
        : [];
    });
  };

  const phantomGaps = all.filter((el) => {
    const parent = getComputedStyle(el.parentElement);
    const own = getComputedStyle(el);
    const spaced = /flex|grid/.test(parent.display) && (parseFloat(parent.rowGap) > 0 || parseFloat(parent.columnGap) > 0);
    return spaced && !isShown(el) && own.display !== "none" && own.display !== "contents" && !/absolute|fixed/.test(own.position);
  }).map((el) => ({ empty: label(el), parent: label(el.parentElement) }));

  const stackGaps = all.filter((el) => el.children.length > 2).flatMap((el) => {
    const boxes = [...el.children].filter(isShown).map((c) => c.getBoundingClientRect());
    const gaps = boxes.slice(1).map((b, i) => round(b.top - boxes[i].bottom));
    const stacked = gaps.length > 1 && gaps.every((g) => g >= 0);
    return stacked && new Set(gaps).size > 1 ? [{ parent: label(el), gaps }] : [];
  });

  const radiusOf = (el) => {
    const value = getComputedStyle(el).borderTopLeftRadius;
    const box = el.getBoundingClientRect();
    const px = value.includes("%") ? Infinity : parseFloat(value);
    return px >= Math.min(box.width, box.height) / 2 ? null : px;
  };
  const corners = all.filter(isShown).flatMap((el) => {
    const inner = radiusOf(el);
    let outerEl = el.parentElement;
    while (outerEl && !radiusOf(outerEl)) outerEl = outerEl.parentElement;
    if (!outerEl || inner === null) return [];
    const paints = inner > 0 || /^(img|video|button|input)$/i.test(el.tagName);
    const box = el.getBoundingClientRect();
    const outerBox = outerEl.getBoundingClientRect();
    const inset = round(box.left - outerBox.left);
    const outer = radiusOf(outerEl);
    const nearCorner = Math.abs(inset - (box.top - outerBox.top)) <= 1 && inset >= 0 && inset < outer;
    const expected = Math.max(0, outer - inset);
    return paints && nearCorner && Math.abs(inner - expected) > 0.5
      ? [{ inner: label(el), outer: label(outerEl), outerRadius: outer, inset, now: inner, expected: round(expected) }]
      : [];
  });

  const h1 = document.querySelector("h1")?.getBoundingClientRect();
  return {
    path: location.pathname,
    viewport: document.documentElement.clientWidth,
    titleLeft: h1 ? round(h1.left) : null,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    fontSizes: [...new Set(all.filter((el) => isShown(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).map((el) => getComputedStyle(el).fontSize))],
    nearMisses: [...nearMisses("left"), ...nearMisses("right")],
    phantomGaps, stackGaps, corners,
  };
})();
```

How to read it:

- `nearMisses`: edges more than 0 and up to 8px apart. Neighbors in one column should be 0. An offset that equals a container's own padding, such as an image inset 8px in its card, is deliberate. Unrelated columns that happen to be close are not faults either.
- `phantomGaps`: empty elements that still consume a flex or grid gap (L1). A shown neighbor of 0 height is the usual culprit.
- `stackGaps`: vertical gaps that differ inside one parent. Fine when the difference shows grouping (L3), a fault when it does not.
- `corners`: top left corners that break L4, with the value they should have.
- `fontSizes`: more than four needs a reason (T1).
- `titleLeft`: run it on every page at one viewport width. The number should not change (L2, L5).

It cannot see inside a cross-origin frame, a canvas or a closed shadow root. List those under Not checked. In native apps use the platform's layout inspector and compare frames the same way.
