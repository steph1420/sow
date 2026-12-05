# RDs3 v2: three workflow concepts

Base: Stable SoW v0.48.2. Lucid Calm (`../index.html`) stays as the visual reference; every concept below uses its colours, type and tick states. These are structure and workflow changes, not a reskin. Mockups only, fake names.

## 1. Steve's daily journeys today (v0.48.2), and the friction

The app opens on Overview. Marking happens in Checklist. Everything else sits behind More › Settings.

| # | Journey | v0.48.2 taps | Friction |
|---|---|---|---|
| J1 | Open app → start marking the right class | 1 (Open on a card) | Fine, but first you have to read the cards to find which class is next |
| J2 | Tick all | scroll to the end of 42 pupils + 1 | Tick all is the last row of the list |
| J3 | Skip one child for one date | 3 (name, Skip, close) | (auto-skip already covers most cases) |
| J4 | Mark on time (back-date) | 1 hold | Fine |
| J5 | Move to the next subject | 2 (Overview tab, Open) + scroll | No way to go from one class to the next; it is a ping-pong through Overview |
| J6 | Switch Set ↔ Submitted | 3 (⋮, Submitted, close), and 3 back | Buried; the current mode is not visible |
| J7 | Pending only | 2 (⋮, Pending only) | Buried; state invisible |
| J8 | One child's history | 1 in the same class; 3–4 from another class | Fine in class |
| J9 | What's still pending? | 0 for percentages; names: 3 (Open, ⋮, Pending only) | Two summaries (Overview cards and Quick overview) |
| J10 | Sync now / Back up now / Toast time | 4 + scroll / 3 + scroll / 4 | Deep for the one frequent one (Sync) |
| J11 | Change date | 2 (date pill, date) | Dates popover and the All dates page do the same job |
| — | Scrolling 42 pupils | about 7 rows visible, about 6 screens | Header takes 27% of the screen |

Screens that exist mostly for historical reasons: the **Checklist tab** (it only ever shows the class you opened from Overview), **More › History** (the same cards as Overview), **All dates** (it duplicates the date popover), the **More popup** (three links), and the **⋮ popover** (a top-right menu holding the two most used switches).

## 2. Concept 1 · Today

**Idea:** open the app straight onto the next class to mark. You mark, tap Next, and you're done. There are no tabs.

Screens (`c1/`): 01 Today · 02 Marking · 03 Child history · 04 Submitted + Pending · 05 Class sheet (dates, view, tools) · 06 Class done → Next · 07 Settings drawer.

| Journey | v0.48.2 | Today |
|---|---|---|
| J1 start marking | 1 (you choose) | **1** (Continue marking; the app has chosen) |
| J2 Tick all | scroll + 1 | **1** (always in the thumb bar) |
| J5 next subject | 2 + scroll | **1** (Next · KGB) |
| J6 Set ↔ Submitted | 3 | **1** (segment in the header) |
| J7 Pending only | 2 | **1** (chip) |
| J9 pending everywhere | 0 / names 3 | **0** ("29 to go" on Today) / names 2 |
| J10 Sync now / Backup / Toast time | 4+ / 3+ / 4 | **2 / 3 / 2** |
| J11 change date | 2 | 2 (title → date chip) |
| J3, J4, J8 | 3, 1, 1 | same |
| pupils visible | ~7 | ~9 |

**Removed or merged:**
- The bottom tabs are gone. Overview becomes **Today**, the Checklist tab becomes the marking screen, and the More popup becomes the **gear drawer**.
- **More › History** and **All dates** merge into "All classes & dates" on Today and the date chips in the class sheet.
- The **⋮ popover** is gone. Mode and Pending move into the header as visible controls. Everything else moves to the **class sheet**, opened by tapping the title or ⋯.

**Where every feature went:**
- **Marking:** tap, swipe, hold-to-on-time, tap name → history, long-press name → Select, A–Z strip, and Undo/Redo stay on the marking screen. Undo/Redo stay in the header.
- **Thumb bar:** Tick all, plus the progress count.
- **Class sheet:**
  - Date chips and All dates.
  - 1 / 2 dates.
  - Quick overview, Copy marks, Share, Find a pupil, Select, Restore snapshot, Edit topic, Add date.
  - A "Compact header" option, which replaces the panel-collapse chevron.
- **Gear drawer:**
  - A Sync card with Sync now.
  - Hold time and Toast time.
  - Subjects & sheets, Roster, Sharing, Backups & restore, Appearance.
  - Sync details (data source, connection check, Pair/Join/Setup file).
  - About, with Keyboard shortcuts and Developer options inside it.
- **Unchanged:** toasts, auto-skip, the late notch, and the skip dash.

## 3. Concept 2 · Register

**Idea:** the class looks like a paper register, with pupils down the side and recent dates across. Subjects sit one tap apart, so marking, history and pending are all on one screen.

Screens (`c2/`): 01 Register · 02 Hold-to-mark + toast · 03 Date sheet (tap a date header) · 04 Child history · 05 Classes (tap the class name) · 06 Submitted + Gaps only · 07 Menu.

| Journey | v0.48.2 | Register |
|---|---|---|
| J1 start marking | 1 | **0** (opens on the last register, today's column highlighted) |
| J2 Tick all | scroll + 1 | 2 (date header, Tick all), no scroll |
| J5 next subject | 2 + scroll | **1** (subject chip) |
| J6 / J7 | 3 / 2 | **1 / 1** |
| J8 child history | 1 | **0** for the last 4 dates (it is the row); 1 for everything |
| J9 pending | 0 / 3 | **0** (column footer counts); all classes 1 |
| J10 | 4+ / 3+ / 4 | 2 / 3 / 2 |
| J11 change date | 2 | **0** (dates are columns; older ones scroll sideways) |
| pupils visible | ~7 | ~8, each with 4 dates |

**Removed or merged:**
- The bottom tabs are gone.
- **Overview, All dates and History** merge into the **Classes** sheet and the register's date columns.
- The **1 / 2 dates** setting merges in, because the register always shows 4 dates.
- The **Dates popover, Copy marks, Tick all and Quick overview** merge into the **Date sheet**.
- **Pending only** becomes **Gaps only**.
- The A–Z strip becomes Find a pupil (search), plus an edge fast-scroll with a letter bubble.

**Where every feature went:**
- **Register cells:** tap, hold-to-on-time, and swipe along a row.
- **Child history:** tap a name.
- **Select:** long-press a name.
- **Date sheet:** Tick all, Copy from the previous date, Share, Quick overview, Hide column, Move date, and Edit topic.
- **Menu (⋮):** the same drawer as Concept 1.
- **Restore snapshot:** in the menu, under Backups.

## 4. Concept 3 · Roll call

**Idea:** classes are a swipe deck. Marking is a focused, full-screen roll call with big name tiles and a thumb bar.

Screens (`c3/`): 01 Deck · 02 Roll call · 03 Hold + late + skip + toast · 04 Hide done + Submitted · 05 Everyone marked → Next · 06 Child history · 07 Settings drawer.

| Journey | v0.48.2 | Roll call |
|---|---|---|
| J1 start marking | 1 | 1 (Start roll call) |
| J2 Tick all | scroll + 1 | **1** |
| J5 next subject | 2 + scroll | **1** (› in the header, or Next) |
| J6 / J7 | 3 / 2 | **1 / 1** (thumb bar) |
| J8 child history | 1 | 1 (› on the tile) |
| J9 pending | 0 / 3 | **0**: the deck card lists who is still to mark |
| J10 | 4+ / 3+ / 4 | 2 / 3 / 2 |
| J11 change date | 2 | 3 (More, Other dates, date): worse |
| pupils visible | ~7 | **~18**, so the whole class fits in about 2.3 screens |

**Removed or merged:**
- The bottom tabs are gone.
- **Overview, Quick overview and the Share preview** merge into the deck card.
- **Pending only** becomes **Hide done**.
- **Select** becomes drag across tiles to tick.
- The **A–Z strip** becomes Find a pupil plus edge fast-scroll.
- **Two dates side by side is not available as a view in tiles.** You switch dates instead. This is the one real loss.

**Where every feature went:**
- **Tiles:** tap ticks, hold marks on time, › opens history.
- **Thumb bar:** Undo, Hide done, Tick all, Set/Submitted, More.
- **More:** Redo, Share, Other dates and topics, Copy marks, Restore, Find a pupil.
- **Settings:** the same drawer as Concept 1.

## 5. Recommendation

**Concept 1 · Today.**
- It has the biggest wins where Steve spends his day (start, Tick all, next subject, mode, pending, Sync) and keeps the list he already loves, so every gesture still works the same.
- Concept 2 is the most powerful for history and catch-up, but it is denser, and Tick all gets one tap further away.
- Concept 3 is the most pleasant to tap, but it loses side-by-side dates and makes changing the date slower.
- A sensible path: build Today first, then offer Concept 3's tiles as a "Roll call" view inside the marking screen later if Steve wants it.
