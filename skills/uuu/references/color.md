# Color and surface (C1 to C5)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series.

There are three generated looks, and a fix for one often lands in the next:

| Look | Markers |
| --- | --- |
| The purple one | violet to pink gradients, glows, gradient text, blurred blobs, glass, sparkles |
| The beige one | cream page, terracotta button, serif on headings only |
| The neutral one | white cards with hairline gray borders, a single blue or black accent, every row led by an icon on a tinted tile |

After any color change, compare the result with all three. Cover the logo: if the screen could belong to a bank, a gym and a to-do app equally well, it is still a template.

## C1. No glows, gradients or colored shadows

**Tell:** purple to pink fills, `background-clip: text`, `blur-3xl` blobs behind content, a colored halo around a card or button.
**Fix:** one flat color. Get emphasis from size, weight, contrast and space.

Before:

```css
.cta   { background: linear-gradient(90deg, #7c3aed, #ec4899); box-shadow: 0 0 24px rgb(124 58 237 / .5); }
.title { background: linear-gradient(90deg, #a78bfa, #f472b6); background-clip: text; color: transparent; }
```

After:

```css
.cta   { background: var(--action); color: var(--on-action); }
.title { color: var(--text); font-size: var(--text-title); font-weight: 600; }
```

**Leave it when:** a neutral fade hints at more content to scroll, a neutral scrim keeps text readable over a photo, the gradient is data such as a heatmap scale, or a small neutral shadow shows that a menu floats above the page. If a gradient is the documented brand, keep it in the brand's places and flag it.
**Source:** rule 11 (Part 2).

## C2. No beige default either

**Tell:** a cream page (`#F4F1EA`, `#FAF7F2`), a terracotta accent (`#D97757`) and a serif used only for headings, whatever the product is. Each part is fine alone. The set, on a product with no reason for it, is the template.
**Fix:** take the palette from the subject: its materials, places, equipment, packaging, uniforms, signage or existing brand. Name the source of each color in one phrase. If you cannot, it is a default.

Before, a tennis court booking page:

```css
:root {
  --page: #FAF7F2;
  --text: #2B2622;
  --action: #D97757;
  --font-heading: "Playfair Display", serif;
}
```

After, taken from the court and the ball:

```css
:root {
  --page: #14532D;
  --text: #FFFFFF;
  --action: #D9F24B;
  --on-action: #14290F;
  --font-heading: var(--font-ui);
}
```

Before swapping a palette, check text at 4.5:1, large text and meaningful icons at 3:1, in light and in dark. Dark mode is its own set of values, not an inversion.

**Leave it when:** cream, clay or a serif is the brand's own look, or the user chose it. A palette swap changes identity: propose it with the reason and wait, unless you were asked to restyle.
**Source:** rule 42 (Part 5). The neutral look as a third template is from unslop-anything.

## C3. Color only for meaning

**Tell:** a blue icon, a green one, an orange one, purple tags and a teal subtitle, none of which mean anything.
**Fix:** neutral by default. Give color one job per hue: selected, urgent, wrong, action due. Then the one colored thing on the screen is the thing to look at.

Before, a plant care list:

```html
<li><svg class="text-teal-500">…</svg> Fern      <span class="tag pink">Shade</span>  <span class="blue">Water Friday</span></li>
<li><svg class="text-amber-500">…</svg> Calathea <span class="tag green">Shade</span> <span class="blue">Water today</span></li>
```

After:

```html
<li><svg class="icon">…</svg> Fern     <span>Shade</span> <span>Water Friday</span></li>
<li><svg class="icon">…</svg> Calathea <span>Shade</span> <span class="due">Water today</span></li>
```

```css
.icon { color: var(--text-secondary); }
.due  { color: var(--attention); font-weight: 600; }
```

The words carry the meaning too, so it survives color blindness and grayscale. Keep routine destructive actions neutral in a list. Red "Remove" links on every row look like a list of failures.

**Leave it when:** the color is the data: chart series, calendar categories, map layers, product swatches. A brand color on the shell of a Persuade or Experience page is identity, not noise.
**Source:** rule 24 (Part 3). The note on destructive actions is from gwevans/skills.

## C4. No colored left borders

**Tell:** a thick colored stripe down the left of cards or other rounded boxes, often a different color on each. An inset shadow or a pseudo-element drawing the same stripe counts.
**Fix:** delete it. Separate items with space or a quiet fill. If the stripe carried a status, say the status in words.

Before:

```css
.notice { border-left: 4px solid #8b5cf6; border-radius: 12px; }
```

After:

```css
.notice { background: var(--surface-quiet); border-radius: 12px; padding: 16px; }
```

**Leave it when:** the color is a real key, such as a calendar's own categories, or the line is a neutral convention: a blockquote rule, a timeline rail, the current item in a side menu. The author's own clarification is that a left border on a plain row can be fine. The tell is the colored stripe on cards and rounded elements.
**Source:** rule 1 (Part 1) and the author's reply in that thread.

## C5. Fewer borders, no boxes in boxes

**Tell:** a bordered card holding bordered sections holding bordered rows holding bordered fields.
**Fix:** remove borders from the inside out. Group with space and a heading. Allow at most one hairline between groups.

Before:

```html
<div class="border rounded p-4">
  <div class="border rounded p-4">
    <h3>Delivery</h3>
    <div class="border rounded p-2">12 Quay Road</div>
  </div>
  <div class="border rounded p-4">…</div>
</div>
```

After:

```html
<section class="group"><h3>Delivery</h3><p>12 Quay Road</p></section>
<section class="group">…</section>
```

```css
.group + .group { margin-top: 32px; padding-top: 32px; border-top: 1px solid var(--hairline); }
```

Try it without the hairline first. If the spacing alone makes the groups clear, leave the line out.

**Leave it when:** a dense table needs row rules, or the border is what identifies a control, such as a text input. An input still needs a visible edge or fill.
**Source:** rule 28 (Part 3).
