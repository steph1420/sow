# RDs3 — design direction "Lucid Calm"

Base: Stable SoW v0.48.2 (tag `rds3-base-v0.48.2`). A visual and layout overhaul only. No new features, no removed features, no changed gestures. Mockups are static HTML at 360 px wide (`mock/`), photographed at 360×652, DPR 3 (`shots/`).

**One idea:** fewer boxes, the same calm. The app keeps its near-black field and its single green. What changes is how much of the screen is chrome, how the text is sized, and that every screen and sheet is built from the same few parts.

## 1. Colour

Same variable names as the live app (`--bg --surface --text --text-sec --text-ter --tint --accent --sub --late --danger --hairline`). Colour palettes (Default, Tangerine, Sky …) only override `--tint` and the surface family, so they carry over unchanged. Night and Day both exist in the app, so both are designed.

| Role | Night | Day | Used for |
|---|---|---|---|
| Field `--bg` | #0A0B0E | #F4F5F7 | page background |
| Surface `--surface` | #121419 | #FFFFFF | search/context pill, grouped lists, cards |
| Raised `--surface-2` | #171A20 | #FFFFFF | sheets (one step lighter = "above") |
| Control `--surface-3` | #1D2027 | #FFFFFF | segmented thumb, toasts, chips |
| Hairline | white 7% | ink 9% | all dividers |
| Text / secondary / tertiary | #F2F3F5 / #A4AAB4 / #8A919C | #12141A / #4F5560 / #666C77 | contrast on bg 17.7 / 8.4 / 6.2 (Night), 16.9 / 6.9 / 4.8 (Day) |
| Accent (done, primary) | #30D158 | #147A3A | ticks, active tab, primary action |
| Submitted | #8B7CF7 | #5B4BD1 | Submitted ticks and the mode label |
| Late | #FF9F0A | #9A5800 | corner notch only |
| Empty tick outline | white 34% | ink 46% | 3.0:1 against the field (was about 1.2:1) |

**Rule: green means "done / go".** It is removed from decoration: Overview eyebrows, titles and Settings icons become neutral. Primary buttons are a soft green tint with a green outline, never a solid slab (so "Back up now" and "Sync now" stop being the loudest thing on screen). Amber appears only as the late notch (and the Overview ring when a class is low). There is no red anywhere in marking.

## 2. Type (system font stack, so it is instant and offline)

| Style | Size / line | Weight | Used for |
|---|---|---|---|
| Display | 28 / 34, −0.022em | 600 | "Overview" |
| Title | 20 / 24, −0.018em | 600 | class name, page and sheet titles |
| Headline | 17 / 22 | 600 | card titles, quick overview dates |
| Body | 16 / 22 | 500 | pupil names, row titles (was 15) |
| Secondary | 14 / 20 | 400–500 | topics, helper text |
| Caption | 13 / 18 | 500 | row sub-lines |
| Micro | 11 / 14, +0.07em, caps | 600 | section labels, column labels (minimum 11, was 10) |

Numbers (roll, counts, dates) use tabular figures so columns line up. Two weights carry almost everything: 500 and 600.

## 3. Spacing, shape, depth

- **4-pt grid**: 4 · 8 · 12 · 16 · 20 · 24 · 32. One page gutter, **16 px**, everywhere (was 8–16). Hit areas stay at least 44 px.
- **Row height 52 px**; header about 132 px, so a 652 px screen shows about 9 pupils, up from 7.
- **Radii**: control 10 · card 16 · sheet 24 (top) · tick 8 · pill 999.
- **Depth**: three levels as today. Cards 1, toasts 2, sheets 3. Sheets are also one surface step lighter, which reads as "above" without a heavy shadow.

## 4. Icons

One family: **Lucide** (ISC licence, free to use), 20 px, 1.75 px stroke, round caps. It replaces the text glyphs (▦ ✓ ⋯ ↶ ↷ ⋮ ⌕ ≡ ● ▤ ⎘ ↗ ⟲ ◎ ◷ ⚙ ⌨). About 40 inline SVGs, roughly 10 KB, so there is no new dependency and nothing to download. Settings icons are neutral grey on a soft tile; the rainbow is gone.

## 5. Motion (calm; every item respects the existing "reduce motion" setting)

- Tick: box fills in 180 ms, check draws in. No bounce, no delay before the state changes.
- Press feedback: a 4% tint on the row, 120 ms. No scale.
- Hold-to-mark ring: unchanged, growing over the chosen Short / Medium / Long.
- Sheets: rise in 260 ms with an ease-out curve; drag down to close, as today.
- Toast: fades up 6 px in 180 ms; sideways swipe dismisses, as today.
- No looping animation anywhere, and no sync-status dot or other attention indicator.

## 6. Components

- **Checklist header (3 lines, was 3 bands):** Title with Undo · Redo · ⋮ on the same line; one **context pill** "📅 Mon 2 Nov · Picture composition ▾" (taps open the Dates sheet); column header with the date and what the ticks mean ("SET" or lilac "SUBMITTED"). The ⋮ keeps its place. Pending only shows as a small "Pending only" label inside the pill.
- **List:** one continuous surface; hairline between pupils, inset from the roll number. No box around each pupil.
- **Tick:** same four states as today (on, late notch, skipped dash, hold ring) at 28 px.
- **A–Z strip:** letters only, no rail. It still has a 32 px touch lane and the same grip.
- **Tab bar:** line icons, a single soft pill as the active indicator (the little bar above it goes).
- **Sheet (one pattern for all):** 24 px top radius, grabber, title + one-line subtitle, 44 px close button, optional footer. Used for Tools, Child history, Dates, Quick overview, Share, Restore.
- **Tools sheet:** replaces the ⋮ popover. Mark as (Set | Submitted), then a 3-column grid of tiles: Pending only (shows on/off by tint), Find a pupil, Filter by name, Quick overview, Copy marks, Share; Restore snapshot as a row.
- **Segmented control:** the same part for Set | Submitted, 1 date | 2 dates, Stable | Beta, and the Short / Medium / Long pickers (with the milliseconds visible).
- **Grouped rows:** 56 px, grey icon tile, title, one-line sub, value or chevron. Used throughout Settings and Sync.
- **Overview card:** flat, no green eyebrow; title, "Wed 28 · 18/42", topic on its own line; ring on the right; footer "Share" and a soft green "Open ›".
- **Toast:** unchanged card. Rule added: 12 px above the lowest thing (tab bar or an open sheet), one at a time.

## 7. Navigation and where things move (and why)

| Change | Why |
|---|---|
| Tools popover (top-right) becomes a bottom sheet; ⋮ stays where it is | Thumb reach on a tall phone; room for clear labels; no keyboard hints on a touch screen |
| Mode label under the date column ("SET" / "SUBMITTED") | You can always see what a tick means; no guessing |
| Date and topic together in one pill under the title | "What am I marking?" in one glance; topic stops being clipped |
| Header 3 bands to 3 lines; pupils without boxes | About two more pupils on screen, and less visual noise |
| Backups & restore gets its own page (from Settings) | A rare action should not be the loudest block on Settings |
| "Marking feel" group in Settings with Short / Medium / Long visible | Hold and Toast time are one tap, not a hidden dropdown |
| "← Back" box becomes a plain chevron before the title | Lighter and standard |
| Sync: Sync now always visible at the bottom; status and connection in two clear groups | The one frequent action is no longer at the bottom of a long form |

Unchanged: three tabs, More as a small popup, Overview filter row, all gestures, A–Z side choice, and all shortcuts.

## 8. Features and gestures kept (nothing dropped)

Tap to tick · swipe along a row · hold a past tick to mark on time (160 / 300 / 480 ms) · tap a name for history, long-press for Select · skip and un-skip · auto-skip toasts and their Undo · Set / Submitted · Pending only · 1 or 2 date columns · Tick all · Quick overview · Copy marks · Share · Restore snapshot · Undo / Redo · A–Z scrub and grip · panel collapse chevron · Find a pupil / Filter by name · keyboard shortcuts · Night / Day / follow phone · colour palettes · Toast time · autosave · Backups · Roster / History / Sharing / Subjects · Sync, built-in connection with override, Pair / Join / Setup file.

## 9. If Steve says build

CSS and markup only; no data or sync code changes. Order of least risk: tokens and type, then tab bar and icons, then rows and tick sizing, then the checklist header, then sheets and Tools, then Settings / Sync / Backups. Each step can ship as a Beta and be rolled back by tag.
