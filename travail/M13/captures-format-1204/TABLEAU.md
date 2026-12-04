# Format LN (M13, 04.12): defect → fixed

Branch `m13/ln-format-1204` (from `origin/m3/train14-1204` @5a569445de).
Cahier: `travail/M3/DESIGN-PROJEKTE-LN-1204.md`.

**Captures**: Chromium, demo world `?dev=dispo&welt=komm`, Administrator profile. The data and the names are invented by the demo world.
- **PROD switch map** (M3, 13:17Z): `_readFromFuerBank` sets `ui:entete_alle_1123`, `ui:entete_modell_1123`, `ln:struktur_1203` and `ui:zentrale_kopf` to `an`, on top of the scene's map. The script checks all four in the page before every capture. This is the same procedure as `travail/M3/revue-int15-1204`; prod itself was not read (no key).
- Under that map, the LN zones are in the dark Ressort band. There is **no ModulKopf header block**, before or after.
- **All captures were retaken** (14:00Z). The earlier ones, taken without `ui:entete_alle_1123`, showed a header that does not exist in prod; they are removed (git history only).
- `vorher/` is taken on 5a569445de.
- `nachher/` is taken on 6144fd1f02 (source identical to 3b8ab0ca78).
- File names: `<before|after>-<n>-<screen>-<390|1280>-<hell|dunkel>.png`. Screens: 1 Zu prüfen, 2 Fehlend, 3 RE setzen, 4 Rechnungen, 5 Tankbelege, 6 Woche, 7 Archiv.

I looked at every image myself. « Capture X » below names the AFTER file that shows the fix; the BEFORE file has the same name.

| # | Defect (owner's capture / cahier rule) | Fixed by | Capture X |
|---|---|---|---|
| 1 | Fehlend: the Sakra line (name + « Kontakt ») and the « Ansprechpartner » line are separated by large gaps (each « Kontakt » took up 44 px) | 44 px tap target kept, but absorbed by negative margins (house precedent `.kf-item-h .linkbtn`); lines at 1.5 | `nachher-2-fehlend-1280-hell.png`, `-390-hell` |
| 2 | Fehlend: beige « Mo LN? Di LN? » chips | neutral chip (`--st-neutral-fl`, muted text) on the `ln-card-tage` row; « ✓ » stays green | `nachher-2-fehlend-1280-hell.png` |
| 3 | Fehlend: beige waiting / Vorschlag box | transparent box, `--bd-soft` border, `--t-klein` text | `nachher-2-fehlend-1280-hell.png`, `-dunkel` |
| 4 | Fehlend: giant pill buttons with emoji ⭐ 📄 📁 | the 3 existing variants only: secondary (1 px border, `--r-s` corners), discreet (link), primary (dark). Drawn at 28 px inside a 44 px target (transparent border); icons from the design system | `nachher-2-fehlend-1280-hell.png` |
| 5 | Fehlend: « Tage ohne LN » row with HUGE buttons, thick grey border, overflowing the card | the row becomes the foot of its card (shared border, dashed separator); the days are normal chips, 44 px target kept | `nachher-2-fehlend-1280-hell.png`, `-390-*` |
| 6 | Fehlend: schedule in italics | no italics in any card | `nachher-2-fehlend-1280-hell.png` |
| 7 | Icons: emoji of various sizes (🗓 🛠 ⭐ 👤 ⏳ 📨 🗂 🔑 🗄 🔒 📎 🗑 ⛽ 👁 …) | `LnIkon`: the design system's drawings (App.jsx `Ic`, 24 grid, 1.8 stroke), one size (1.1em), aligned on the text; no emoji in the status and « Quelle » chips | all `nachher-*` |
| 8 | RE setzen: row title ~20 px bold, bigger than the card title | row title `--t-text` / `--fw-text`, section title `--t-kopf` / `--fw-stark`; Baustelle group in between | `nachher-3-re-setzen-1280-hell.png`, `nachher-1-zu-pruefen-1280-hell.png` |
| 9 | RE setzen: « Arge Stölting · Arge Stölting » repeated (rule 8) | Kunde shown only when ≠ Baustelle: card meta line (EintragKarte, BoxKarte), Rechnungen (RechnungAbgleich), Woche/LNW (LnwTab) | covered by the code; the demo world has no Kunde = Baustelle |
| 10 | RE setzen: 📎 and file name tiny and stuck together | design-system paperclip icon, `--t-klein`, gap `--sp-1` | `nachher-3-re-setzen-1280-hell.png` |
| 11 | RE setzen: « … » isolated at the far right | removed; a « › » chevron at the left of the row (turns « ⌄ » when open), as in the Planungsassistant | `nachher-3-re-setzen-1280-hell.png` |
| 12 | « RE setzen / Rechnungen / Tankbelege » tabs spread over the full width | tabs at their own width, aligned left, `--sp-5` gap | `nachher-3-re-setzen-1280-hell.png` |
| 13 | Quelle chip cream on dark background (inline colour) | `.wchip.ln-quelle` class on tokens (`--akzent-weich` / `--akzent-tx`), switches theme on its own | `nachher-2-fehlend-390-dunkel.png` |
| 14 | « 0/14 Boxen komplett »: gold spaced capitals, wrapped onto 2 lines at 390 | `--t-klein`, no tracking, on one line | `nachher-2-fehlend-390-hell.png` |
| 15 | Rechnungen: italic meta, monospace « Nr. », black pill buttons, mode buttons with emoji 🏗 🔑 🗓, cards stuck together | normal meta, tabular figures, buttons in the 3 variants, icons, `--sp-2` gap between cards | `nachher-4-rechnungen-1280-hell.png` |
| 16 | Rechnungen « Ohne Rechnung im Register »: ~58 px between rows | `.drow` rows `--sp-2`, thin rule between them | `nachher-4-rechnungen-1280-hell.png` |
| 17 | Tables: header and figures | header `--t-klein` / `--fw-text` / muted, figures tabular | `nachher-4-rechnungen-1280-hell.png` |
| 18 | Tankbelege: ⛽ 🛠 👁 🗑 📝 ⏳ | icons; the emoji leave the chips and the `<option>`s | `nachher-5-tankbelege-1280-hell.png` |
| 19 | Archiv › Postfach: buttons with emoji 📄 🗂 ✅ 🗄 🔒 | icons | `nachher-7-archiv-1280-hell.png` |
| 20 | Up to 3–4 weights per card (400/600/800/900) | two per card: 400 and `--fw-text` (`b`, chips, buttons included) | Chromium bench ③ |
| 21 | Sections: tiny / uppercase titles, help text at various sizes | `--t-kopf` / `--fw-stark`, no uppercase transform; help `--t-klein` | all `nachher-*` |
| 22 | **Regression of the format (found by M9, 12:52Z)**: dark text on navy on the inactive tabs of the LN bar; the `.ln-card .ln-card-t` rule hit the ModulBereiche tabs (`ln-card mod-bereich`) | all 14 `.ln-card` rules of the M13 block → `.ln-card:not(.mod-bereich)`; tab labels back to cream, 10.58:1 (active 6.51:1) | `nachher-1-zu-pruefen-1280-hell.png`, all `nachher-*` (row 22 concerns the scene without the band; under the prod map this bar does not exist) |
| 23 | M3 review 13:20Z — Fehlend: chips (« ohne LN », « Eingereicht », « Quelle », « Mo ✓ », « Di LN? ») at ~10–12 px (rule 5) | chips at `--t-klein`, like `.pa2-chip` | `nachher-2-fehlend-1280-dunkel.png` |
| 24 | Fehlend: header day chips « Di LN? » AND footer « Tage ohne LN: Di » (rule 9) | one list per box: the footer stays (its days open their card); the header chip row is hidden when the footer follows (its inline `display:flex` moved to CSS) | `nachher-2-fehlend-1280-dunkel.png`, `-390-hell` |
| 25 | Fehlend, dark: « Akzeptieren » a full white button; mustard Vorschlag frame | standard button (surface, 1 px line); frame `--linie` + softened background (inline `borderColor` removed, M13 pair added) | `nachher-2-fehlend-1280-dunkel.png` |
| 26 | 390: help sentence cut by an ellipsis (« Eingegangene Leistungsnachweise dieser … ») | wraps | `nachher-1-zu-pruefen-390-hell.png`, `nachher-2-fehlend-390-hell.png` |
| 27 | **Owner's refusal (M3, 13:17Z)**: the big ModulKopf header (« LEISTUNGSNACHWEISE · 30.11–06.12.26 / Leistungsnachweise / 18 zu prüfen… » plus 5 tiles) appeared on the captures | the branch adds or reactivates **no** header: `git diff 5a569445de` (source, outside tests) touches no ModulKopf, LnKopf, LnStrukturKopf, mod-kopf, ln-kopf or entete line. Its only header-related line is ProjekteBereich, from M3's hotfix ecb654f141. The header came from the capture scene, which lacked `ui:entete_alle_1123`. Captures retaken with the prod map | all `vorher-*` / `nachher-*`; Chromium bench ⑦ |

## Not done, and why
- **Woche**: this tab shows the week planner itself (the Planungsassistant, the cahier's reference; PlanungsPanel is M9's). Not touched. Its captures are there for comparison.
- **Rechnungen**: the uppercase section titles (« RECHNUNG ZUORDNEN — MANUELL · A-NUMMER · LEISTUNGSZEITRAUM ») are literal business text, so not changed. The red « Vorschläge in ANDEREN Wochen » box still contains two nested boxes.
- **Archiv › Postfach**: the filter fields keep the existing grid (full width, `minmax(180px,1fr)`).
- **Dark LN tab bar**: M9's. Measured: the grey subtitle `.mod-bereich-unter` of the inactive tabs is 2.28:1 in light mode, ALREADY on the base 5a569445de (same value). That is not the format; it is left to M9 / M3.

## Proof
- **Chromium alignment benches** (`src/__tests__/m13-ln-format-1204/ln-format-browser.test.js`): 14/14, UTC and Berlin, on 6144fd1f02. ①–④, ⑥ and ⑦ run under the PROD switch map; ⑤ runs without the band (that is the only place its bar exists).
  - ① RE setzen: row smaller and lighter than the section title; one left edge and one right edge for every row; sub-tabs < ¼ of the bar.
  - ② Fehlend and RE setzen at 390, light and dark: no horizontal overflow, nothing sticks out of its card.
  - ③ Fehlend: ≤ 2 weights per card, no italics.
  - ④ Archiv: every checkbox inside its `<label>`, on the same line as its text.
  - ⑤ LN tab bar, 1280, light and dark: every tab label ≥ 4.5:1 (red on 8e4b20ddad: « Zu prüfen » 1.24, « Fehlend » (active, dark) 1.95).
  - ⑥ Fehlend, 390 and 1280, dark: chips at `--t-klein`; no box with both day lists visible; Akzeptieren not a light full button; no mustard Vorschlag frame; no help sentence cut (red on 637820b5e1: chip 12 px / 10 px).
  - ⑦ PROD switch map, 390 and 1280, 7 screens: no `header.mod-kopf`, no `.ln-kopf-titel`, no `.mod-bereich` bar is rendered (« Woche » leads to the Wochenplan; it is checked too). The same bench without the prod map is red (`mod-kopf` + 5 more).
- **Behaviour witness** (`ln-format-zeuge.test.jsx`, condition 4): cards, anchors and buttons (label, disabled, title) in order. AUS, then ON on Fehlend / Zu prüfen (card open) / RE setzen (card open), roles lnb and einsatzleiter. Identical to the reference taken by the same code on 5a569445de. 9/9, UTC and Berlin.
- **M9 fingerprints** (ln-struktur-a l.18, ln-struktur-c l.93 and l.100): unchanged. `_ln-format-m13.js` undoes the M13 format, exact pair by exact pair, before their reconstruction. The list of pairs is the list of changes.
