# RDs3 audit — Stable SoW v0.48.2 (phone, 360×652)

Source: steph1420/sow at tag rds3-base-v0.48.2 (commit 9ffc5ad; the tag is on GitHub, so the base is backed up), run on demo data with fake names only. Before-shots are in `current/` (Night and Day). Nothing in the real app was changed.

## 1. What already works, and must be kept

- **The calm.** Near-black field, hairline edges, one green for "done". Nothing blinks, nothing nags, and there is no sync-status dot. This is why it feels relaxed. The overhaul keeps all of it.
- **The speed.** A tick is instant and there are no modals in the marking path. No animation sits between a tap and the box changing. This is the rule for the redesign: nothing may add a step or a wait.
- **The tick language.** Soft green tint plus outline for Set, lilac for Submitted, amber corner notch for late, dashed dash for skipped, a growing ring while you hold. These four states are already clear and Steve likes them. They stay as they are, only a little larger and crisper.
- **Every gesture and function.** Tap, swipe along the row, hold to mark on time (and its Short/Medium/Long setting), tap a name for history, long-press a name for Select, A–Z scrub and the draggable grip, panel collapse, Undo/Redo, Pending only, Quick overview, Copy marks, Share, Restore snapshot, 1/2 date columns, Tick all, keyboard shortcuts, Night/Day, 9 colour palettes, Toast time, autosave. Nothing is dropped.
- **The structure Steve locked** (docs/LOCKED_UI.md): three tabs Overview · Checklist · More, More as a small popup (Roster, History, Settings), ⋮ for tools, thin A–Z, Undo/Redo near the top, filters sliding `{classes} | {dates}` on Overview.
- **Token system.** Colours, spacing and shadows are CSS variables, and colour palettes only override a few of them. The new look keeps the same variable names, so palettes and Day keep working.

## 2. Where it could feel more premium and more logical

Evidence in brackets points at the before-shots.

### Layout and hierarchy
1. **The Checklist header takes 27% of the screen before the first pupil** (`02-checklist`). It is three bands: title with the date pill, then a row whose left half is empty and holds only Undo/Redo/⋮, then the column header. First pupil starts at about 174 px; only 7.3 rows are visible.
2. **"What am I marking?" is scattered.** Class is top-left, date is a pill top-right, the topic is a clipped word in the column header ("Picture c…", and in two-date mode "Nouns …" / "Picture c…", see `04-two-dates`). One quiet line "date · topic" would answer it at a glance.
3. **State is hidden.** Set vs Submitted is only visible in the ⋮ menu, and otherwise only by the tick colour. Pending only is also invisible once the menu closes. Steve's own rule (t216u) is "I don't ever guess".
4. **Every pupil is its own outlined card**, with a tick box inside it, about 8 px apart (`02-checklist`). Forty-plus boxes-in-boxes is visually noisy and costs height (58 px per row).
5. **The A–Z strip is a bordered rail laid over the list** and the tick boxes sit hard against it (`02-checklist`).
6. **Quick overview and Tools do different jobs but look nothing alike**; see Consistency below.

### Type
7. **No clear scale.** Sizes 10, 12, 15, 16, 22 and weights 500/550/600/650/700 are mixed. The class title is only 16 px while "Overview" is large and Settings is another size again. Micro labels are 10 px, below a comfortable minimum.
8. Pupil names are 15 px; the thing you read all day could be 16 px.

### Spacing
9. **Gutters vary** (8, 10, 12, 14, 16 px) from screen to screen, so left edges do not line up between header, rows and tab bar.

### Colour
10. **Green is used for everything**: eyebrow labels on Overview, titles in "Open", Back arrows, big buttons, ticks, tab. When green is everywhere, "done" stops standing out.
11. **Settings is a rainbow** of icon tiles (teal, orange, green, blue, violet) with two large hero tiles with a blurred glow (`16-settings`). The colours carry no meaning.
12. **"Back up now" is the loudest control in the app** (full-width bright green) and it sits inline on Settings, though it is a rare action (`16b-settings-scrolled`).

### Consistency
13. **Icons are a mix of text glyphs** (▦ ✓ ⋯ ↶ ↷ ⋮ ⌕ ≡ ● ▤ ⎘ ↗ ⟲ ◎ ◷ ⚙ ⌨). They differ in weight and baseline between phones and fonts. The tab bar shows three different styles in a row.
14. **Tab bar has two active signals**: a green pill and a small bar on top (`02-checklist`).
15. **Six overlay patterns**: ⋮ popover menu, Dates popover (a card hanging from the top), child sheet, Copy sheet, Quick overview, Share. Different radii, headers, close controls and toast positions.
16. **Child history sheet** (`08-child-history`): Skip chip, SKIPPED chip and the tick box are three different control styles in the same column; the stats line has no separators; the late legend is tiny.
17. **Settings rows**: Hold and Toast time are dropdowns whose value ("Medium") reads as plain text, with no sign that it can be tapped, and the three options are not visible until you open it.

### Navigation and the ⋮ menu
18. **The tools menu hangs from the top-right**, the hardest place for a thumb on a tall phone, and it covers the list. It shows keyboard hints (`/`, `Ctrl+F`, `O`) that mean nothing on a phone. "Find pupil" and "Filter by name" read as the same thing. It also stays open after picking Set/Submitted (`05-submitted-mode`).
19. **Back is a boxed button** ("← Back") that matches nothing else. A plain chevron before the title is the usual, lighter pattern.
20. **Overview cards have two destinations.** The card opens All dates, but "Open" opens the Checklist; both are plain text of equal weight (`01-overview`). Behaviour is fine; the affordance is not.

### Day theme
21. Day has the same structure and the same issues; it also inherits the weak empty-box outline (about 1.2:1). The new empty outline is set to 3:1 in both themes.

### Settings › Sync (new look in v0.48.2)
22. **Long, boxed form**: Data source card, Check connection, Status, Connections (three text inputs), Other devices and Sync now stack as seven separate cards with different paddings. The one frequent action, **Sync now**, is at the very bottom and must be scrolled to; "Test sheet" and "Pull only" are two more ghost buttons below it (`17-sync`, `17b-sync-lower`).
23. **Connection facts are scattered**: the connected sheet appears in Status and again in Connections; the token field is a full-width input even when a built-in token is in use.

### Toasts
24. Toasts already have one look (opaque card, Undo in green, ×) and that is right. What is missing is a stated rule: where it sits (above the tab bar, or above a sheet) and one at a time. The Quick overview sheet, for example, lets a toast cover its footer buttons.

## 3. What I did not check
- Real-device fonts: mockups use the same system-font stack as the app, rendered here with Linux fallback fonts. Heights are close, not identical, to an Android or iPhone render.
- Behaviour: these are static pictures. Motion notes in DESIGN.md are a proposal, not a prototype.
