# Format LN round 2 (M13, 04.12): defect → fixed

Branch `m13/ln-format2-1204`, from `06114eb323`, M3 review of 14:12Z.

**Captures**: Chromium, demo world `?dev=dispo&welt=komm`, Administrator profile. The data and the names are invented.
- PROD switch map, checked in the page before every capture: `ui:entete_alle_1123`, `ui:entete_modell_1123`, `ln:struktur_1203` and `ui:zentrale_kopf` set to `an`.
- `vorher/` is taken on 6144fd1f02 (source identical to 06114eb323).
- `nachher/` is taken on 76d6135164.
- Also **Dateien › Baustellen-Postfach** (`*-baustellen-postfach-<1280|390>-<hell|dunkel>.png`), where LnPostfach is mounted outside the LN module. It is opened on a site that has an LN section (Kaiserslautern Hbf).
- Screens: 1 Zu prüfen, 2 Fehlend, 3 RE setzen, 4 Rechnungen, 5 Tankbelege, 6 Woche, 7 Archiv. Widths 390 and 1280, light (`hell`) and dark (`dunkel`).

| # | Defect (M3, 14:12Z) | Fixed by | Capture X |
|---|---|---|---|
| 1 | Archiv: « 266 » in the title tile; « RE » in the RE setzen tile | line icons from the house map (`secIkone`): inbox for the Postfach, euro for RE setzen. The same applies to the other text tiles found by bench ⑨: Rechnungen « € » and « ○ », and Erlös « € » | `nachher-7-archiv-1280-*`, `nachher-3-re-setzen-*`, `nachher-4-rechnungen-*` |
| 2 | Archiv: the filter card is a card inside a card | in the LN module, `.lnp` loses its frame (border, background, padding): one level | `nachher-7-archiv-1280-*` |
| 3 | Archiv: very dense LN cards (3–4 rows of chips, 6 buttons, « Archivieren » alone on its line) | one row of essential chips: the period, the Quelle, and the most urgent status (red, then amber, else the first). « Nächste Handlung » stays visible. Everything else is folded under « Details ». One visible action: the first **enabled** button in yesterday's order (Öffnen, Zuordnen, Bereit zur Unterschrift, Annehmen, Korrektur, …, Archivieren). The others sit behind « … », in their order. Buttons drawn sober (28 px, 44 px target) | `nachher-7-archiv-1280-*`, `-390-*` |
| 4 | Quelle chips with ⚠️ / 👷 / 🗂 (and ✍) | at display time only: the source emoji becomes `LnIkon` (person, team, archiv, stift). The text comes from the logic (`quelleText`), which is unchanged | `nachher-7-archiv-*`, Fehlend « ⓘ » |
| 5 | Rechnungen and Archiv: titles in CAPITALS | normal case, same words: « Leistungsnachweis-Postfach », « Rechnung zuordnen — Manuell · A-Nummer · Leistungszeitraum », « Automatische Vorschläge 1:1 — bestätigen (n) ». The app speaks German only, and `tt` is the identity | `nachher-4-rechnungen-*`, `nachher-7-archiv-*` |
| 6 | Fehlend chips: 12 px at 1280 | 13 px at both widths. `--t-klein` is 13 on the phone but 12 on desktop (`FS_SKALA`), so above 640 px (`TELEFON_MEDIA`) the chips take `--fs-md` (13). Tokens only, and the reader's text-size setting still applies | `nachher-2-fehlend-1280-*`; bench ⑥ |
| 7 | Sub-tab counters red, band counters ivory | neutral (`--st-neutral-fl` / `--tinte`). None of these numbers means overdue: « Rechnungen zu bestätigen », « Tankbelege ohne Zuordnung », « Baustellen ohne LN » | `nachher-4-rechnungen-*`, `nachher-3-re-setzen-*` |
| 8 | Train15b review: « Woche wieder öffnen » shows a CLOSED padlock (`schloss`) | new drawing `schlossOffen` (open padlock) in `LnIkon`. The closed padlock stays where it belongs: « Woche dokumentarisch abschließen », and the month closed in BoxKarte | covered by the code (the demo world has no closed week to reopen) |
| 9 | Train15b review: LnPostfach in Dateien › Baustellen-Postfach (outside `.ln-mgmt[data-anker="ln"]`): `.ln-ikon` has no style | base `.ln-ikon` rule independent of the LN scope: 1.1em, aligned to the text (−.18em), text colour, small gap after the icon (none inside a chip). Inside LN, the existing scoped rule still applies. « Details » keeps its ›/⌄ marker outside LN as well (`styles.js` Postfach block) | `nachher-baustellen-postfach-1280-*`, `-390-*` (before: `vorher-baustellen-postfach-*`) |
| — | (point 3, « zuordnen » pale in dark) | withdrawn by M3 (14:13Z): it is in Projekte (M11), not in LN | — |

## Not done, and why
- **Baustellen-Postfach**: the title « LEISTUNGSNACHWEIS-POSTFACH » (`h4.ln-h4`, Dateien module) is still in capitals. It is outside LN, so I did not touch it. Tell me if it should follow too.
- **Rechnungen KPI tiles** (« ZUGEORDNET », « VORSCHLÄGE (1:1) »…): these are the labels of the house `Kpi` component, uppercase through CSS in every module. They are not card titles, so I did not touch them. Tell me if they should follow too.
- **Rechnungen help text** (« Drei Modi: MANUELL = … »): sentence text, unchanged.

## Proof
- **Chromium benches** `src/__tests__/m13-ln-format-1204/ln-format-browser.test.js`, 16 tests:
  - ⑥ (adapted): chips at **13 px** at 390 and 1280.
  - ⑧ Postfach witness. For each card, the SAME buttons (anchor, label, disabled, title) as on 06114eb323. The reference was recorded by the same code: `fixtures/postfach-06114eb323.json`. The visible action is the first enabled one in yesterday's order, and the others follow in their order. Also checked: one row of essential chips (1 to 3), no source emoji, and `.lnp` has no border.
  - ⑨ Zu prüfen, Fehlend, RE setzen, Rechnungen, Archiv (1280, dark): every title tile is an svg (no number, no text); no title in CAPITALS; no red counter.
- **Benches adapted without weakening them:**
  - `ln-postfach-breite-1117`: LnPostfach.jsx stays at 1 308 lines. The card helpers live in `src/modules/ln/postfachKarte.jsx` (outside `components/`: they are not components, `audit-schirm-rendu`).
  - `wortlaut-266-postfach-rendu`: every `lnp-` class of the JSX has its rule in the Postfach block of `styles.js` (`lnp-kern`, `lnp-details`, `lnp-details-s`). Not `lnp-mehr`: that is already the « Mehr » of LnSec (`design.klassen-existieren`).
  - `r351-lb2`: the Postfach still displays `d.herkunftText ? tt(d.herkunftText)`. The icon is applied around it.
- **M9 fingerprints:** the « 266 » → 📥 tile in LnManagementView gets its exact pair in `_ln-format-m13.js`.
