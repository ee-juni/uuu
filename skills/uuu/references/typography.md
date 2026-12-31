# Typography and formatting (T1 to T7)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series, counted across Parts 1 to 5.

## T1. Three or four font sizes

**Tell:** every element on a card has its own size: 11, 12, 13, 14, 15, 18, 22.
**Fix:** pick three or four sizes for the product. Separate the rest with weight and color. Count sizes per screen, not per stylesheet.

Before:

```css
.title  { font-size: 22px; }
.price  { font-size: 18px; }
.name   { font-size: 15px; }
.detail { font-size: 13px; }
.date   { font-size: 12px; }
.badge  { font-size: 11px; }
```

After:

```css
:root { --text-title: 1.5rem; --text-body: 1rem; --text-small: 0.875rem; }
.title        { font-size: var(--text-title); font-weight: 600; }
.name, .price { font-size: var(--text-body); font-weight: 600; }
.detail       { font-size: var(--text-body); color: var(--text-secondary); }
.date, .badge { font-size: var(--text-small); color: var(--text-secondary); }
input, select, textarea { font-size: max(1rem, 16px); }
```

**Leave it when:** a landing headline or an article needs one display size above the scale. Inputs on phones stay at 16px or more even if the scale says less, because iOS Safari zooms the page when a smaller input takes focus.
**Source:** rule 17 (Part 2).

## T2. A chosen typeface, not the default one

**Tell:** Inter on everything because the starter had it, or a serif on headings only because it looked "premium" or the brief said "handmade".
**Fix:** look at the lettering that already exists around the subject: signs, labels, equipment, packaging, printed forms. Name one of those objects and choose a face close to it. Then check the face against two or three concrete words for the product's character. Words alone lead to the same few faces every time, and clean, modern and minimal describe every template. One family usually covers the interface. Add a second only if it has a job, such as large headlines. Prices, counts and timers are not a job for a third, monospace face (see T3). Check the weights, numerals and languages the product needs before committing, and match icon stroke to the text weight (see K5 in [components-states.md](components-states.md)).

Before, a children's swimming school on the starter font:

```css
body { font-family: Inter, sans-serif; }
```

After, a rounded face close to the depth numbers painted along a pool edge. It also fits "friendly, sturdy, loud":

```css
@font-face {
  font-family: "Nunito";
  src: url("/fonts/nunito-variable.woff2") format("woff2");
  font-weight: 200 1000;
  font-display: swap;
}
:root { --font-ui: "Nunito", ui-rounded, system-ui, sans-serif; }
body { font-family: var(--font-ui); }
```

**Leave it when:** the font is part of the brand, the user picked it, or the app should feel native to its platform and uses the system font. Changing a typeface changes identity, so propose it before doing it.
**Source:** rule 49 (Part 5), with the direction step from heydamir/unslop and Hallmark.

## T3. Numbers that line up

**Tell:** amounts start at the left of the column, so decimal points wander from row to row.
**Fix:** right-align numeric columns and their headers, use the same number of decimals, and switch on tabular figures.

Before:

```html
<td>$1,118.10</td>
<td>$96.5</td>
```

After:

```html
<th scope="col" class="amount">Amount</th>
<td class="amount">$1,118.10</td>
<td class="amount">$96.50</td>
```

```css
.amount { text-align: right; font-variant-numeric: tabular-nums; }
```

Check that the font has tabular figures. If `1111` and `8888` render at different widths, it does not, and the property does nothing.

When the body font has them, that is enough for prices, counts and timers too. Do not load a monospace family just to stop digits from moving.

**Leave it when:** the number is a name, such as a phone number, order number or postcode. Those align with text. Code editors, terminals and technical docs already have a monospace face with a job, so numbers there may use it.
**Source:** rule 34 (Part 4). The note on monospace is from google-gemini/demolab.

## T4. One format per kind of value

**Tell:** `Jan 4, 2027`, `01/05/27` and `2027-01-06` in one app, or `$1,250.00` beside `980 USD` and `$1.4k`. The same goes for `min` and `minutes`.
**Fix:** one formatter per kind of value, used everywhere. Remove inline formatting at the call sites.

Before:

```js
row.date = new Date(job.date).toLocaleDateString();
row.total = "$" + job.total;
```

After:

```js
const dayFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatDay = (isoDay) => dayFormat.format(new Date(isoDay));
export const formatMoney = (amount) => moneyFormat.format(amount);
```

`timeZone: "UTC"` is for date-only strings such as `2027-01-04`, which JavaScript parses as UTC midnight. Moments in time use the reader's zone.

**Leave it when:** the original wording is a quote, the user's locale changes the format consistently, or a chart axis needs a compact form the whole chart shares.
**Source:** rule 23 (Part 3).

## T5. Plain punctuation

**Tell:** `¶` and `§` as ornaments, dashes stitching half-sentences together, curly quotes for flavor, labels that trail off in dots. The same ornament in markup: a headline cut by `<br>` so that its second line can switch to italics.
**Fix:** use a period, a comma, or two sentences. Labels, headings and buttons need no closing punctuation. A headline is one sentence in one style, and the browser decides where it wraps.

Before:

```text
§ Storage — your files, always with you...
Search anything...
```

After:

```text
Storage
Search
```

Before, a headline split for effect:

```html
<h1>Skates sharpened<br><em>while you wait</em></h1>
```

After:

```html
<h1>Skates sharpened while you wait</h1>
```

**Leave it when:** it is a range (34–36), a minus sign, a legal reference that really uses `§`, correct quotation marks around a real quote, or the platform convention that a menu item opening a dialog ends in an ellipsis. Italics stay for the title of a work, a foreign word or a species name, and a fixed line break stays in a poem or an address.
**Source:** rule 18 (Part 2). The split headline is from google-gemini/demolab.

## T6. Text gets the width it needs

**Tell:** a label and description fold into a strip one or two words wide because a wide control sits beside them.
**Fix:** give the text the flexible column, cap the control, and stack them when the row gets narrow. Test with the longest real label and with text at 200%.

Before:

```css
.setting { display: flex; }
.setting .control { width: 320px; flex-shrink: 0; }
```

After:

```css
.settings { container-type: inline-size; }
.setting { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 24px; align-items: center; }
@container (max-width: 28rem) {
  .setting:has(select) { grid-template-columns: 1fr; }
}
```

A three-way segmented control that eats the row usually reads better as a menu.

**Leave it when:** the narrow column is a real data column whose values are short, such as a unit or a quantity.
**Source:** rule 45 (Part 5).

## T7. No separator characters between facts

**Tell:** `2 beds · 64 m² · Floor 4 | $1,450`, or `.join(" · ")` in the code.
**Fix:** lay the facts out in columns or on separate lines. The value people compare between items, often the price, goes at the right edge so it lines up down the list.

Before:

```html
<p>14 Canal Street</p>
<p>2 beds · 64 m² · Floor 3 | $1,450 per month</p>
```

After:

```html
<li class="home">
  <h3>14 Canal Street</h3>
  <p class="price">$1,450 per month</p>
  <ul class="facts"><li>2 beds</li><li>64 m²</li><li>Floor 3</li></ul>
</li>
```

```css
.home  { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 24px; }
.price { text-align: right; font-variant-numeric: tabular-nums; }
.facts { grid-column: 1 / -1; display: grid; grid-template-columns: 5rem 5rem 1fr; padding: 0; list-style: none; }
```

Fixed fact columns make the second line scannable too. If a fact is missing, leave its cell empty so the others stay in place.

**Leave it when:** the character belongs to the format: breadcrumbs, dates, fractions, file paths, code.
**Source:** rule 44 (Part 5).
