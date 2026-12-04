# int15 — visual review of the real app, Projekte module (8c23348f2d)

Captures: `/tmp/claude-0/-home-user-josan-app/333c1008-6b92-5632-80c6-e489856a84d5/scratchpad/int15/cap/` (script `cap.cjs` in the parent folder, metrics in `metrics.json`).
Method: vite dev :5191 in /home/user/wt-int15 (node_modules symlinked), `?demo=dispo` → Projektmanager → Projekte, Chromium, deviceScaleFactor 1, full page, 1280x900 and 390x844 (390 = resize after navigation), light/dark forced through `html[data-theme]`.
Switch map (prod keys, per M3): `_readFromFuerBank({ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf: "an"})`. Also forced: `lnMailSetzen(true)` and `lnProjektBueroSetzen(true)`, which bring in LN-Versand and LN-Modus. The demo has no rights table, so for the LN-Versand captures only, `sonder.ln_mail_senden` was injected in the page.
Files: 01-liste, 02-register, 03-katalog, 04-projekt-kl (+ `-secNN` crops per section), 05-projekt-ma (+ crops, light), 06-lnv-1..5 (5 tabs), 07-register-offen (InfraGo expanded), 08-katalog-infrago. Each one at {1280,390}-{light,dark}.

## Hero / ModulKopf check (top priority)
**Under the prod keys there is NO `header.mod-kopf` and NO hero on any Projekte or LN-Versand screen** (DOM probe on all 40 captures: only `div.zentrale-kopf` h=34, the dark band, plus `h2.zentrale-titel`). The dark Ressort band with tabs is displayed.
Without these keys (the demo default), the big hero is displayed: PJ / "Projekte" / sentence / "2 NACHTRÄGE OFFEN" / tiles / "Neues Projekt →" + "Baustellen-Register". This hero is the fallback. Do not ship any build where these keys could be missing.

## Console / overflow
- Console errors: **0** (pageerror + console.error) on all screens.
- `documentElement.scrollWidth > clientWidth`: **never** (1280 and 390).
- At 390, the band `section.zentrale` scrolls horizontally: 488/390, and 633/390 with LN-Versand. The tabs on the right are off-screen, **including the active tab** (Preiskatalog, LN-Versand).
- LN-Versand: the 5 tabs show only `Einstellungen konnten nicht geladen werden. (PGRST301)` (no backend in demo). Tab bodies (Absender, Empfänger…) cannot be judged here.
- No LV/Lose project in the demo data ("Noch kein LV" on both projects). Los view and NachtragModell were not capturable.

## Defects

| # | Screen | Viewport/theme | Defect | Rule | Likely file |
|---|---|---|---|---|---|
| 1 | Register, Katalog, LN-Versand | all | The card is titled **"PROJEKTE & NACHTRÄGE (2)"** with "+ Neues Projekt" even when the Bereich is Register / Preiskatalog. The actual content is nested inside it as a second framed card ("Baustellen-Register — nach Kunde…", "Preiskatalog je Kunde…"), so there is a card inside a card with a double border/shadow | 8, 2 | modules/projekte/components/ProjekteBereich.jsx (list section ~l.431-660) |
| 2 | all Projekte | 1280/390, both | Top bar title and breadcrumb stay "Projekte & Nachträge" on Register / Katalog / LN-Versand. The same label appears 4 times (top bar, breadcrumb, band, card) | 8 | ProjekteBereich.jsx + header (useModulBandMelden) |
| 3 | 390 band | 390, both | Horizontally scrolling tabs, active tab off-screen (Preiskatalog, LN-Versand) | 6/2 | modules/gemeinsam/ZentraleBand.jsx, zentraleBand.css |
| 4 | Project header | all | Emojis in buttons: 📄 PDF, 🗑 Löschen, 🗄 Archivieren, text arrow ← Alle Projekte; 💼 in the Kunde chip | 9 | ProjekteBereich.jsx l.678, 694, 695, 701 |
| 5 | Project header | 390 | The 4 buttons grow to 44 px (28 px at 1280) and wrap: "← Alle Projekte" ends up alone on its own line | 5, 2 | ProjekteBereich.jsx (sec-h actions) |
| 6 | Project header | all | "Marge nicht messbar — kein Erlös erfasst" is a bold beige chip, while the note next to it ("180,00 € Nachträge…") is free text in 11 px. Two forms of notice side by side | 7, 4 | ProjekteBereich.jsx (key figures, M12) |
| 7 | Machbarkeit | all | Field heights differ: text inputs 38 px vs date / select / number 44 px | 3 | modules/projekte/components/MachbarkeitPanel.jsx |
| 8 | Machbarkeit | all | "➕ Funktion" button: emoji ➕, 28 px tall, sits next to 44 px fields and is not aligned with the field baseline. "🧭 Machbarkeit prüfen": emoji in the primary button. 5 font weights in the card (400/600/650/700/800) | 9, 5, 3, 2 | MachbarkeitPanel.jsx l.150 + button |
| 9 | Machbarkeit | all | Form framed inside a second inner box (card in a card) | 2 | MachbarkeitPanel.jsx |
| 10 | LV & Lose | all | Title "LV & Lose" in mixed case with **no icon tile**, starting at x≈10 while every other card title is uppercase and starts after the icon (x≈77). Dashed box "Noch kein LV…" with the "Mengenermittlung importieren" button stuck right under it (0 gap), 44 px, white, a style of its own | 1, 9, 7, 2, 5 | modules/projekte/components/LvLosePanel.jsx l.235 |
| 11 | Baustellen des Projekts | all | The "A-Nr A-2291 ×" chip is a 52 px tall box (≠ .pa2-chip). Dashed help box. Suggestion buttons are long 28 px pills. "zuordnen" sits alone in the bottom-right corner, pale (looks disabled), not aligned with its field. The floating "J" bubble covers it at 1280 | 4, 7, 5, 3 | ProjekteBereich.jsx (Passende Baustellen…) |
| 12 | SOLL | all | Dashed box "Je Funktion: Soll-Stunden…". Material field 38 px vs other fields 44 px. 6 font sizes / 4 weights in the card. At 390 the 13 functions stack into 13 cards (~190 px each, ≈1300 px of scrolling); "Ist (h) ✎" wraps onto 2 lines | 7, 3, 1 | ProjekteBereich.jsx (SOLL grid, M11) / src/styles/projektFormat.js |
| 13 | LN-Modus | all | Footer note "Nur die Leitung stellt den LN-Modus ein." in 11 px free text (a third help style). 10 px label (hard-coded px?) | 7, 1 | modules/projekte/components/ProjektLnModus.jsx l.75 |
| 14 | Verlauf | all | Title mixes uppercase and mixed-case figures ("VERLAUF — 5 Schichten · 47,5 h · 2.010,00 €"). KW/Monat/Jahr are three separate 44 px buttons instead of a segmented control; at 390 they sit on their own line, right-aligned. The header background of the first cell (ZEITRAUM) differs from the other cells (band stops at ~275 px). "▸ 1 Baustelle" uses a text glyph | 1, 5, 6, 9 | ProjekteBereich.jsx (Verlauf) |
| 15 | Nachtrag-Kandidaten | all | Row titles in **16 px bold** ("Funktion 325 ist nicht im Soll vereinbart") are larger than the card title (14 px): the exact error the brief names. An empty band with a double divider sits between the header and the first row. 4 primary gold buttons stacked (one per row). Very long title (sentence in uppercase) | 1, 5, 2 | ProjekteBereich.jsx (Kandidaten) |
| 16 | Nachträge | all | Row title 16 px > card title 14 px. On one line: primary button 44 px + secondary buttons 28 px (different heights). Label "Grund der Entscheidung" in sentence case, unlike the uppercase .lbl labels elsewhere. Comment icon on its own line above the text. N-002 / "Erfasst" chips both grey (status not tinted). Dashed box at the bottom. Header summary in wide letter-spacing | 1, 5, 3, 4, 9, 7 | ProjekteBereich.jsx / nachtrag.js (Nachträge section) |
| 17 | Machbarkeit, Kandidaten, Nachträge | dark | Primary buttons ("Machbarkeit prüfen", "zur Prüfung geben", "Als Nachtrag erfassen") in **pale beige** with dark text: they look disabled | 5, 10 | btn-prim dark tokens (styles) |
| 18 | Projekte list | 1280 | Labels "Sortieren" / "Kunde" inline to the left of the fields instead of above them. "So funktioniert's" floats alone with ~40 px of empty space. Sort select is 190 px wide for 3 options. 🔍 emoji in the search field. Soll/Ist/Abweichung labels at 10 px; 6 font sizes / 4 weights in the card | 3, 9, 1, 2 | ProjekteBereich.jsx (list) |
| 19 | Projekte list | 390 | "+ Neues Projekt" on its own line, right-aligned under the title. Rows put the chevron in the top-right corner while the figures sit on 4 lines | 2 | ProjekteBereich.jsx |
| 20 | Register | all | Lone link icon on its own line above the sentence. The sentence "Nummern im Plan OHNE Projekt…" is in **16 px** regular, larger than the card title. A-Nr suggestions as outlined 28 px pills (44 px stacked one per line at 390: 8 buttons ≈ 420 px). Two search fields on the same screen (global 52 px + register 38 px, different styles) | 9, 1, 4, 8, 3 | ProjekteBereich.jsx (Register) |
| 21 | Register expanded | 1280 | A-NR column: header left-aligned, values right-aligned. "A-2270, A-2305" breaks in the middle of a token ("A-" / "2305"). Projekt-Nr / Share-ID / SAP columns contain only "—". WOCHEN wraps. The first header cell has a different background | 6 | ProjekteBereich.jsx (Register table) |
| 22 | Preiskatalog | all | Label "Kunde" in bold black mixed case (≠ .lbl uppercase muted). Kunde field 38 px vs price cells 44 px. Without a customer selected there is no empty state (just a lone field) | 3, 6 | src/components/TarifFeld.jsx + ProjekteBereich.jsx |
| 23 | LN-Versand | all | Load error shown as raw red text with a technical code "(PGRST301)", no notice box | 7 | modules/projekte/lnVersand/LnVersandSchirm.jsx |
| 24 | LN-Versand | 390 | Tabs on a 2-column grid, 3 rows (Verlauf alone on the last row), ~52 px per row: heavy | 5/2 | LnVersandSchirm.jsx l.106 (.lnv-reiter) |
| 25 | SOLL / Katalog | dark | Placeholders "48,5", "20,0 h" barely readable (estimated contrast < AA) | 10 | projektFormat.js / dark tokens |
