# Words on the screen (M1 to M10)

Each rule has a tell, a fix, a before and after, and the case where you leave it alone. "Source" numbers are the 50 rules of @gkurttech's series. Punctuation is T5 and value formats are T4 in [typography.md](typography.md).

## Before you write

1. Read the code behind the control: the handler, the request, the states it can end in. A screenshot does not tell you what a button does.
2. Write the button label first. Then read only the title and the buttons. Add a sentence only for what a person would still get wrong.
3. Never invent a policy, deadline, refund, limit or guarantee. If the code does not show it, ask, or list the gap in the report.
4. Change a string where it lives (translation file, CMS, prop default), in every language you can edit. Keep variables and plural forms intact.
5. Leave wording that already works alone.

## M1. Delete helper text that repeats the label

**Tell:** a gray line under every title and field that says the title again.
**Fix:** delete it. Try reading only labels and controls. If nothing is lost, nothing was needed.

Before:

```text
Export transactions
Export your transactions to a file you can download and use.
Format
Choose the format for your export.
[Submit]
```

After:

```text
Export transactions
Format   CSV
[Export 312 transactions]
```

**Values and statuses repeat too.** Look for one fact shown in several sections of the same screen: in the title, again in the details, again beside the button. Keep it in the section where people need it to act, and take it out of the others. Before you delete a copy, check that the one you keep says at least as much.

Before:

```text
Throwing for beginners   Full
Details    Tuesdays, 7 PM. All 12 places taken
Booking    Class full. All 12 places taken   [Join waiting list]
```

After:

```text
Throwing for beginners
Details    Tuesdays, 7 PM
Booking    All 12 places taken   [Join waiting list]
```

A count and the rows it counts are not copies of each other. "3 overdue" above a list and "Overdue" on those three rows both stay.

**Leave it when:** it prevents a real mistake or answers something people do get wrong: "Use the name on your passport". Form hints that carry a format rule stay, and stay visible. A value may also appear again where someone is about to commit to it, such as the total beside the pay button (M10).
**Source:** rule 2 (Part 1), better-microcopy. Repeated values and statuses are from [a post by Grant Evans](https://x.com/gwevans6/status/2138319284417810651).

## M2. Name the thing in the heading

**Tell:** "Your files, finally free", "Room to breathe", "Sleep well tonight".
**Fix:** Files, Storage, Backups.

Before:

```html
<h2>Room to breathe</h2>
```

After:

```html
<h2>Storage</h2>
```

**Leave it when:** it is the headline of a landing page. It can have a voice there, and it still has to say what the product does for whom, in words that would not fit a competitor.
**Source:** rule 4 (Part 1).

## M3. Delete AI hype words

**Tell:** a sentence that stays true for any product.
**Fix:** say what it does and stop. Replacing one hype word with a milder one does not help. Usually the whole phrase goes.

Do not use:

| Group | Words |
| --- | --- |
| From the series | seamlessly, effortless, game-changing, supercharge, elevate, cutting-edge, unlock your potential |
| Same family | seamless, effortlessly, unleash, empower, revolutionize, transform the way you, next-generation, world-class, best-in-class, robust, powerful, magic, magical, delightful, all in one place, take it to the next level, reimagined, AI-powered (as praise) |
| Same rhythm | "Not just X. Y.", "Plan. Track. Ship.", "Say goodbye to X" |

Before:

```text
Supercharge your workflow with seamless, AI-powered scheduling.
```

After:

```text
Suggests times when everyone is free.
```

**Leave it when:** the word is literal: power in a battery app, robust in a statistics tool, "unlock" on a door lock. Never as praise. Quoted customer words stay as they were said.
**Source:** rule 27 (Part 3). The second and third groups are collected from the referenced repos and common usage.

## M4. No eyebrow labels

**Tell:** a small pill or tracked capitals above the headline: `POTTERY, REIMAGINED`, `FEATURES`, `✨ NEW`.
**Fix:** delete it. The headline starts the section. If the eyebrow held a real fact, move it into the headline or the text.

Before:

```html
<p class="uppercase tracking-widest text-xs">Pottery, reimagined</p>
<h1>Evening classes for beginners</h1>
```

After:

```html
<h1>Evening pottery classes for beginners</h1>
```

**Leave it when:** it is not an eyebrow: a breadcrumb, a date or byline on an article, a table header, a form label.
**Source:** rule 14 (Part 2).

## M5. Buttons name the action

**Tell:** Submit, OK, Confirm, Yes, Save changes.
**Fix:** verb plus object, matching what the handler does. The dialog title, the button and any later message use the same verb.

| Before | After |
| --- | --- |
| Submit | Send invite |
| OK | Archive class |
| Confirm | Pay $64.00 |
| Save changes (in a rename dialog) | Rename |
| Yes / No | Delete draft / Keep draft |

**Leave it when:** the button says Cancel or Close, which already say what they do. "Save changes" is fine on a long form where many unrelated fields are saved together.
**Source:** rule 16 (Part 2), better-microcopy.

## M6. Never invent numbers, proof or policies

**Tell:** "6,545+ happy customers", "99.9% uptime", "10x faster", five stars with no source, "Cancel anytime" that nobody checked.
**Fix:** show real content or nothing. A number needs a source you can point to. A promise needs code or a policy page behind it.

Before:

```html
<p>Trusted by 10,000+ teams. 99.9% uptime.</p>
```

After, with a claim the page can prove:

```html
<p>Six indoor courts, open until 11 PM.</p>
```

If the slot must stay, mark it as unfilled: `[customer count, from owner]`. List it in the report. Sample data inside a mock-up is allowed when it is labeled as sample data.

**Leave it when:** the number comes from data, a contract or a page you can link to. Then add what it measures and when.
**Source:** rule 19 (Part 2), better-microcopy.

## M7. Say what went wrong

**Tell:** "Oops! Something went wrong. Please try again later."
**Fix:** three parts. The cause in plain words. A mark on the thing at fault. A button that is the way out.

Before:

```text
Oops! Something went wrong.
[OK]
```

After:

```text
Visa ending in 4417   Expires 11/26   (marked)
Your card expired in November. Pay with another card.
[Change card]
```

In code, keep the message tied to the field:

```html
<label for="card">Card</label>
<input id="card" aria-invalid="true" aria-describedby="card-error">
<p id="card-error">Your card expired in November. Pay with another card.</p>
```

When the cause is unknown, do not guess. Say what is safe, if the code makes it true: "Not saved. Your text is still here." Offer the retry. Keep the raw code in a details line or the log for support.

**Leave it when:** naming the cause would leak something, as in sign-in errors that would reveal whether an account exists. Then be vague about the cause and clear about the next step.
**Source:** rule 33 (Part 4).

## M8. Words customers know

**Tell:** Utilize, Initiate retrieval, `dev_7f3a-lamp`, `ERR_4012`, and the same thing called "workspace" here and "project" there.
**Fix:** the word people would say out loud, and one word per concept across the product.

| Before | After |
| --- | --- |
| Utilize this template | Use this template |
| Initiate firmware sync | Update now |
| dev_7f3a-lamp | Hallway lamp |
| Authentication failure | Wrong password |

**Leave it when:** the readers are experts and the term is theirs: "rebase" in a Git client, "systolic" in a clinic tool. IDs stay where people copy them, such as an API key page.
**Source:** rule 36 (Part 4). One term per concept is from gwevans/skills.

## M9. Skip the greeting

**Tell:** "Good morning, Alex! 👋", "Welcome back!", "Here is what is happening today".
**Fix:** drop the greeting and let the heading report the state of the work.

Before:

```html
<h1>Good morning, Alex! 👋</h1>
<p>Here's what's happening today.</p>
```

After:

```html
<h1>5 repairs today</h1>
```

The number is live, so handle 0 and 1: "No repairs today", "1 repair today".

**Leave it when:** a conversation or a support inbox is the product and the greeting is a message from a person. On a dashboard, never.
**Source:** rule 47 (Part 5).

## M10. Keep what changes the decision

Cutting text is the goal of M1. This rule limits it. Some facts change what a person would do, and they stay even if the screen looks busier.

| Keep | Example |
| --- | --- |
| Scope that differs from what is selected | 4 rows ticked, all 280 exported: "Export all 280 customers" |
| Whether it can be undone, and for how long | "Moves to Trash for 30 days" or "Deletes it forever" |
| Who gains or loses access | "Anyone with the link can edit" |
| Money: charge, renewal, refund, end of access | "You keep access until March 31. No refund for March." |
| Real progress | Sending, sent and delivered are three states. Say the one that is true. |

Before:

```text
Delete workspace?
Are you sure you want to continue?
[Cancel] [Confirm]
```

After, when the code deletes permanently and removes members:

```text
Delete Harbor Pool?
This deletes 42 bookings forever and removes access for 6 members.
[Cancel] [Delete workspace]
```

Every number and period in these examples has to come from the product's own code or policy. If you cannot find it, ask one question instead of filling it in.

**Leave it when:** the short version already tells the whole story, or the action is trivially reversible. Do not pad it with a warning. "Are you sure?" is never the useful sentence.
**Source:** better-microcopy.
