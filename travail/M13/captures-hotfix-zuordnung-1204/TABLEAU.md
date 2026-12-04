# HOTFIX « où est le zuordnung des LN ? » (M13, 04.12)

Branch `m13/hotfix-zuordnung-1204` from `b0470d0c47` (train16). Plan approved by M3 at 16:48Z: presentation only, same handlers, same guards.

**Captures**: Chromium, demo world `?dev=dispo&welt=komm`, Administrator profile. The data and the names are invented.
- PROD switch map, checked in the page before every capture: `ui:entete_alle_1123`, `ui:entete_modell_1123`, `ln:struktur_1203` and `ui:zentrale_kopf` set to `an`.
- `vorher/` is taken on b0470d0c47.
- `nachher/` is taken on 9011ce845a.
- Screens: 1 Zu prüfen, 2 Fehlend, 7 Archiv. Widths 390 and 1280, light (`hell`) and dark (`dunkel`).

| # | Defect | Fixed by | Capture |
|---|---|---|---|
| 1 | Fehlend: « Manuell zuordnen », « Zeitraum auf alle Baustellen », « Nach A-Nummer » and « Aus Datencenter zuordnen » were folded under a « Zuordnen … » summary (M9's C-2) | no fold: a visible « Zuordnen: » row in the card, under LN anfordern / LN selbst hochladen | `nachher-2-fehlend-1280-hell.png`, `-390-*` (before: `vorher-2-fehlend-*`) |
| 2 | Fehlend: no Zuordnung gesture stood out as the next step | « Manuell zuordnen » is the primary action (`btn-dark`; inverted in dark mode) | `nachher-2-fehlend-*` |
| 3 | Postfach: « Zuordnen » was secondary even when it is the next step | `btn-dark` when `d.aktion.code === AKTION.ZUORDNEN`; otherwise `btn-ghost` as before | Archiv › Postfach, `nachher-7-archiv-*` (only where a card's next step is Zuordnen) |

## Kept folded, and why
- « ✓ Erledigt (n) · diese Woche »: its « Anderer Baustelle zuordnen » RE-assigns an LN that is already assigned. It stays folded with the history.
- The other lines of Zu prüfen / RE setzen are closed: each line is another LN. Opening a line means choosing which LN you work on; no Zuordnung gesture is folded inside an open line.

## Proof
- **New Chromium bench** `src/__tests__/m13-hotfix-zuordnung-1204/zuordnung-sichtbar-browser.test.js`.
  - Under the PROD map, on Zu prüfen (first line open), Fehlend, Rechnungen and Archiv, at 1280 and 390, it checks every button whose label contains « zuordn »:
    - visible: `checkVisibility` (false inside a closed `<details>`);
    - clickable: `elementFromPoint` at its centre, after scrolling to it.
  - On b0470d0c47: **red 2/9**. Fehlend 1280 and 390: « Manuell zuordnen » and « Aus Datencenter zuordnen » « invisible (dans <details> fermé .ln-struktur-zuordnen) ».
  - On the hotfix: 9/9.
- **ln-struktur-c C-2, adapted at M3's request**: it used to say « not open by default »; it now requires the Zuordnung block to contain **no** `<details>` / `<summary>`. Labels and order unchanged. The gestures and rights per profile are unchanged, card by card (same test file).
- **M9 fingerprints**: `_ln-format-m13.js` gets 2 exact pairs (div ↔ details + summary, closing tag), and the « Manuell zuordnen » pair now includes ` btn-dark`.
- LnPostfach.jsx stays at 1 307 lines (`ln-postfach-breite-1117`).
