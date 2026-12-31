# Components, icons and hierarchy (K1 to K12)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series. For loading, empty and error states see B5 in [motion-behavior.md](motion-behavior.md) and M7 in [microcopy.md](microcopy.md).

## K1. One primary button per view

**Tell:** Edit, Download, Duplicate and Send invoice are all solid black.
**Fix:** one filled button for the thing people came to do. The rest become secondary, ghost, or items in a menu.

Before:

```html
<button class="filled">Edit</button>
<button class="filled">Download</button>
<button class="filled">Send invoice</button>
```

After:

```html
<button class="quiet">Edit</button>
<button class="quiet">Download</button>
<button class="filled">Send invoice</button>
```

**Leave it when:** a dialog open over the page has its own primary button, or a list repeats one equal choice per item, as on a pricing page. In a long list, quiet buttons on the rows still read better.
**Source:** rule 26 (Part 3).

## K2. Badges are for exceptions

**Tell:** every row has a pill: Delivered, Delivered, On time, Delayed, Delivered.
**Fix:** normal states are plain text, or nothing. Badge the one that needs attention.

Before:

```jsx
<Badge tone={toneFor(parcel.status)}>{parcel.status}</Badge>
```

After:

```jsx
{parcel.isDelayed ? <Badge tone="attention">Delayed</Badge> : <span>{parcel.status}</span>}
```

**Labels that only decorate are badge clutter too.** Look for a tag, chip or category name that does nothing when clicked and reports no exception. Usual places: on top of a photo, over a heading, in the corner of a card. The shape is no excuse. A square tag with a hairline border is the same habit as a round pill. If the word helps people choose, keep it as plain text in the card's own lines. If not, delete it.

Before:

```html
<article><span class="tag-square">Workshop</span><img src="/media/loom.jpg" alt="Floor loom"><h3>Weaving on a floor loom</h3></article>
```

After:

```html
<article><img src="/media/loom.jpg" alt="Floor loom"><h3>Weaving on a floor loom</h3><p>Workshop</p></article>
```

**Leave it when:** people scan for that status all day and act on every value, as in a dispatch board or an incident queue. Then keep the set small and the meaning steady. A chip that filters, links or can be removed is a control, so it may look like one.
**Source:** rule 6 (Part 1). The note on decorative labels is from google-gemini/demolab.

## K3. One component per kind of job

**Tell:** four yes-or-no settings on one screen, shown as a switch, a checkbox, a Yes/No menu and a pair of On/Off buttons.
**Fix:** reuse the control the project already has. Same question, same control.

| Job | Control |
| --- | --- |
| On or off, takes effect at once | Switch |
| On or off, saved with a form | Checkbox |
| One of a few | Radio group or segmented control |
| One of many | Select or searchable list |

Before:

```jsx
<Switch label="Lane reminders" />
<select aria-label="Pool closures"><option>Yes</option><option>No</option></select>
```

After:

```jsx
<Switch label="Lane reminders" />
<Switch label="Pool closures" />
```

**Leave it when:** the choices really differ, for example one of them has a third state.
**Source:** rule 20 (Part 2).

## K4. Controls next to what they change

**Tell:** a "Quick actions" box at the top with Edit, Change card and Add member, far from the address, the card and the members.
**Fix:** put each control on the row or section it changes, then delete the box.

Before:

```text
Quick actions   [Edit address] [Change card] [Add member]

Payment         Visa ending in 4417
Members         Mina, Tomas, June
```

After:

```text
Payment         Visa ending in 4417      [Change]
Members         Mina, Tomas, June        [Add member]
```

Short visible labels need a full accessible name when several rows share them: `aria-label="Change payment card"`. Start the accessible name with the visible word so voice control still works.

**Leave it when:** the action applies to the whole page or to several selected rows.
**Source:** rule 46 (Part 5).

## K5. Real icons, one set, not the untouched default

**Tell:** 💰, 🚀 and 🔥 as icons, or `✓ ✕ ★` typed as text. Also a stock icon set at its default size and stroke on every card because the starter shipped it.
**Fix:** one line-icon set, one size, one stroke, in the color of the text beside it. Use the set the project has. If identity work is in scope, choose a set whose stroke and corners match the typeface (T2). Then drop every icon that adds nothing next to its label.

Before:

```html
<li>💰 Payments</li>
<li>🚀 Deploys</li>
```

After:

```html
<li><svg class="icon" aria-hidden="true"><use href="/icons.svg#card"></use></svg> Payments</li>
<li><svg class="icon" aria-hidden="true"><use href="/icons.svg#upload"></use></svg> Deploys</li>
```

```css
.icon { width: 20px; height: 20px; stroke: currentColor; stroke-width: 1.75; fill: none; }
```

**Leave it when:** a person typed the emoji, as in a message, a reaction or a name they gave something. A default icon set that suits the product and that someone chose is fine.
**Source:** rule 12 (Part 2) and rule 49 (Part 5).

## K6. No sparkle icon

**Tell:** ✨ or a four-point star on Summarize, Improve, Shorten, or on anything a model does.
**Fix:** name the action. No icon.

Before:

```jsx
<Button><SparklesIcon /> Improve with AI</Button>
```

After:

```jsx
<Button>Shorten</Button>
```

If people need to know that a model writes the result, for accuracy, privacy or cost, say it in words where they decide: "Drafted by a model. Check names and dates." An icon does not disclose anything.

**Leave it when:** never as an AI marker. A product that sells glitter, or a photo tool whose effect is literally sparkles, is not using it as one. If it sits in the brand's logo, put it under Ask first.
**Source:** rule 22 (Part 3) and the author's reply in that thread.

## K7. No arrows on buttons

**Tell:** `Get started →`, `See prices →`.
**Fix:** only the words.

Before:

```jsx
<Button>Get a quote <ArrowRight /></Button>
```

After:

```jsx
<Button>Get a quote</Button>
```

**Leave it when:** it is a chevron `›` on a row that opens something, `↗` on a link that leaves the app, or the arrow is the control itself, as in previous and next in a gallery (with an accessible name).
**Source:** rule 35 (Part 4).

## K8. Real photos, not drawn ones

**Tell:** purple hills and a sun where a photo of the cabin belongs, an illustrated person as a customer, an SVG "product shot".
**Fix:** a real photograph from the user or a licensed source, or an honest empty slot that offers to add one.

Before:

```jsx
<img src="/generated/lake-scene.svg" alt="Cabin by the lake" />
```

After:

```jsx
{cabin.photo
  ? <img src={cabin.photo.url} alt={cabin.photo.alt} width={1200} height={800} />
  : <button className="photo-slot">Add a photo of {cabin.name}</button>}
```

Show the slot only to someone who can add the photo. Visitors get a layout without it.

**Leave it when:** illustration is the product or the brand's own established style, or the drawing explains something, as in a diagram. Never present an invented picture as a real place, person or product.
**Source:** rule 21 (Part 3).

## K9. Famous brands: logos, not a list of names

**Tell:** Spotify, Dropbox, Trello and Discord as text rows, each with the same Connect button.
**Fix:** a grid of official logos where each logo is the button. The name stays for screen readers and on hover and focus.

Before:

```html
<li>Spotify <button>Connect</button></li>
<li>Dropbox <button>Connect</button></li>
```

After:

```html
<ul class="logo-grid">
  <li><button aria-label="Connect Spotify" data-tooltip="Spotify"><img src="/logos/spotify.svg" alt=""></button></li>
  <li><button aria-label="Connect Dropbox" data-tooltip="Dropbox"><img src="/logos/dropbox.svg" alt=""></button></li>
</ul>
```

`data-tooltip` stands for the project's own tooltip. It has to appear on keyboard focus as well as hover. Take logos from the brand's press page, do not redraw or recolor them, and show which ones are already connected.

**Leave it when:** the brand is not widely known. Then show the name beside the logo. Never add the logo of a company the product does not work with.
**Source:** rule 50 (Part 5).

## K10. Number only real steps

**Tell:** 01, 02, 03 above three benefits that have no order.
**Fix:** delete the numbers. For a real sequence use an ordered list, so the order reaches screen readers.

Before:

```html
<div><span>01</span> Careful packing</div>
<div><span>02</span> Free storage</div>
```

After:

```html
<ul><li>Careful packing</li><li>Free storage</li></ul>

<h2>How it works</h2>
<ol><li>Pick a date</li><li>Pack your boxes</li><li>We carry them</li></ol>
```

**Leave it when:** the order is real (steps, rankings, chapters), or people refer to the items by number.
**Source:** rule 39 (Part 4).

## K11. Critique it, then delete more

**Tell:** a greeting banner, three KPI cards nobody asked for, and a row of filter tabs above the four bookings people came to see.
**Fix:** after the first round of fixes, do a second pass that may only delete. For each element left, ask who would miss it and what they could no longer do. If the answer is nobody and nothing, remove it, and remove the code that fed it. Ornaments that pose as interface go in the same pass: a "SCROLL" cue under the hero, or small text turned sideways along the edge of the screen. People know how to scroll. If the first screen looks finished when it is not, let the next section show at the bottom edge.

Before:

```text
Good morning, Priya
[128 bookings] [94% occupancy] [4.8 rating]
All | Today | Upcoming | Past
4 arrivals today ...
```

After:

```text
4 arrivals today
Room 12   Okafor    2:00 PM
Room 4    Lindqvist 3:30 PM
...
```

**Long side lists get shortened, not deleted.** A side list supports the screen but is not why people opened it, such as past repairs on a customer's page. When it runs long, put one line above it that sums it up, show the first few rows, and end with a control that brings up the rest.

- Compute the line from every record in the list, not only the rows on show, and never type it by hand.
- Leave out of the line any value that another section already shows (M1).
- Every hidden row stays reachable, through a button that expands the list or a link to the full one.

Before:

```text
Past repairs
Gear service       Nov 12, 2026   $60.00
Brake pads         Aug 3, 2026    $45.00
... every other repair, down to the first one in 2021
```

After:

```text
Past repairs
23 repairs since March 2021, $1,840.00 in total
Gear service       Nov 12, 2026   $60.00
Brake pads         Aug 3, 2026    $45.00
Wheel truing       May 20, 2026   $30.00
[Show older repairs]
```

**Leave it when:** the list is what the screen is for, as on an orders page or in an inbox. Do not shorten that one. Keep an element when the number drives a decision people make on this screen, or the filter is how they find things. Do not remove a feature or information to look cleaner. If deleting would drop a capability, put it under Ask first. Turned text stays where it is the convention: a chart axis, a map, or a language set vertically.
**Source:** rule 5 (Part 1). Scroll cues and edge text are from google-gemini/demolab. Shortening long side lists is from [a post by Grant Evans](https://x.com/gwevans6/status/2138319284417810651).

## K12. Real buttons and links

**Tell:** a `div` or `span` with a click handler. A mouse can use it. A keyboard and a screen reader cannot.
**Fix:** `<button>` for actions, `<a href>` for places. Keep a visible focus style. When you cut visible text, keep the accessible name.

Before:

```html
<div class="card" onclick="openTrip(7)">Lofoten by ski</div>
<div class="icon" onclick="removeTrip(7)"><svg>…</svg></div>
```

After:

```html
<a class="card" href="/trips/7">Lofoten by ski</a>
<button type="button" class="icon" aria-label="Remove Lofoten by ski"><svg aria-hidden="true">…</svg></button>
```

```css
:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
```

**Leave it when:** the handler sits on a container only to widen a real control's hit area (B1), or a tested component library supplies the role, focus and keys. Check with Tab, Enter and Space before you trust it.
**Source:** una/unslop-ui and unslop-anything.
