# Audit LN · TODO · ASSISTENT (M13, 05.12) — prod afd5b1e51c

Branch `m13/audit-ln-1205` (from afd5b1e51c). Captures: Chromium, demo world `?dev=dispo&welt=komm`, Administrator profile, 390 / 1280, light / dark, no ModulKopf.

**Map**: until M3 provides the EXACT prod map (`outils/m4/carte-md5.mjs`, which needs a database read I do not have), the captures use a PROVISIONAL map. It is the 30.11 prod snapshot from the repository (`src/__tests__/l5/prod-karte-1130.json`) + the 4 format keys + the 5 keys switched on at 07:49Z. Its md5 is checked in the page before every capture. All captures will be redone on the exact map before delivery.

## Functional findings

| # | Defect | Measured / proof | File(s) | Owner | State |
|---|---|---|---|---|---|
| F1 | **todo:frist_erinnerung: duplicate reminder.** The server (T44 `notify_auto_taeglich`, 07:41 Berlin, `notify:auto_taeglich` = an) rings a due task; the client watcher then rings it AGAIN, for the same person with the same text, under a different quelle_id (`auto-taeglich:<day>:todo:<id>` vs `aufgabe:<id>:erinnerung`). The server dedupes only when the client rang first. | code: `supabase/migrations/20261112402130_t44_notify_auto_taeglich.sql` l.144-150 (one-way check); `src/modules/todo/repository.js` l.143-160 (client register only); same recipient: `aufgabe.js` `erinnerungsAdresse`. To be confirmed in prod data by M3 (SQL query sent). | `src/modules/todo/erinnerungsWaechter.js`, `repository.js` | M13 (todo module) | **decision A/B/C requested from M3** |
| F2 | **todo: the « 🔔 Erinnerungen senden » button stays** while reminders now go out automatically. « 1 fällige Aufgabe » is shown even when the reminder is already sent; a click then sends 0. It is also a client sender that knows nothing about the server (same risk as F1). | capture `todo-1-aufgaben-1280-hell` | `src/modules/todo/components/ErinnerungenSenden.jsx` | M13 | to fix together with F1 |
| F3 | **josan.vorwarnen switched on, but shows NOTHING.** ArbZG kind: gated by `planung:arbzg_streng` (kept aus by the owner). Rückstand / Anomalie / Wache kinds: the host never passes their sources (`kennzahlenQuellen`, `anomalie`, `wachen`). So the key has no visible effect, in the Lage or in the band. | `src/legacy/App.jsx:5683` (Lage: `vorwarnZeilen({drole,week,jetzt})`) and `:5216` (band: `bandMitVorwarnen(…, {drole,week,jetzt})`); `src/modules/assistent/vorwarnen.js` l.120-165. Probe in the page: switch = true, 0 lines. | `src/legacy/App.jsx` | **not M13** (App.jsx forbidden) | reported |

**EXACT map from 08:01Z on**: `travail/M4/controle/carte-prod-afd5b1e51c-0801.json` (M3), 1370 keys, md5 **ef46ff04285f**, loaded as-is and checked in the page. It confirms `notify:auto_taeglich` = an (F1) and `planung:arbzg_streng` = aus (F3). 36 « vorher » captures (6 LN tabs + TODO + Lage + Josan-Assistent, × 390/1280 × light/dark): 0 ModulKopf, 0 horizontal overflow.

**F1 update**: confirmed in prod by M3 (08:00Z: 8 duplicates out of 8). Fixed on `m13/todo-doppelglocke-1205` @**dd7ba68f8d** (option A, separate branch so it can be deployed on its own). Bench red on afd5b1e51c, green 6/6.

## Visual findings (exact map)

| # | Screen | Defect | File(s) | Owner | State |
|---|---|---|---|---|---|
| V1 | TODO « Meine Aufgaben » | 27 display emoji: sources 🤖 📌 ✍, 📅 ⏰ ⏳ 🗒 ☀ ≣ 🗂 🔔, role emoji | `todo/components/TodoEcke.jsx`, `AufgabePanel.jsx`, `ErinnerungenSenden.jsx` | M13 | **fixed** `m13/audit-ln-1205` @ea13800001: line icons (`todo/todoIkon.jsx`, house map) |
| V2 | TODO | titles in CAPITALS: « SYSTEM-VORSCHLÄGE », « MEINE AUFGABEN — … », « HEUTE ZU ERLEDIGEN », « MIT FRIST — … », « OHNE FRIST / SONSTIGE », « ERLEDIGT », « STORNIERT / VERWORFEN », « AUFGABEN AM »; field labels SUCHEN / BAUSTELLE / VERANTWORTLICH | `TodoEcke.jsx`; `.lbl` (styles.js) | M13 | **fixed**: normal case, same words; `.lbl` scoped to the screen |
| V3 | TODO | meta text in italics (« System-Radar: … ») | `.kf-item-g` | M13 | **fixed** (scoped CSS `styles/todoModul.js`) |
| V4 | TODO 390 | System-Vorschlag: « Übernehmen » alone on its line, chips scattered | `.kf-item-h` | M13 | **fixed**: priority, « überfällig » and « Übernehmen » on one line |
| V5 | TODO | Report box (« ☀ Tagesbericht ») and « Meine Ziele » / « Tagesziele » / « Wochenziele » (🎯, CAPITALS) | `TodoEcke.jsx` l.241/244 (pinned by `tb-ersatz-bericht-tag`), `tagesbericht/components/MeineZiele.jsx` | tagesbericht (forbidden) | **not touched**: reported |
| V6 | LN Rechnungen 390 | the title « Rechnung zuordnen — Manuell · A-Nummer · Leistungszeitraum » breaks after « A- » | `ln/components/RechnungAbgleich.jsx` l.204 | M13 | **fixed** @2b64784596: non-breaking hyphen U+2011 (« A‑Nummer », same words, line-neutral) |
| V7 | LN Rechnungen | help text « Drei Modi: MANUELL = … OHNE … A-NUMMER … » | `RechnungAbgleich.jsx` | M13 | business text; left as-is (already noted on 04.12) |
| V8 | Josan-Assistent | labels in CAPITALS (« DAS WICHTIGSTE FÜR HEUTE », « JOSAN », « GEMEINT », « ZEIT », « FREI », « ABWESENDE », « ZU BEACHTEN »), emoji 🔊 🎤 | `assistent/components/AssistentFrage(Spaet).jsx`, `styles/assistentModul.js`, `gemeinsam/LinienIcon.jsx` (+mikro, lautsprecher, stopp) | M13 | **fixed** `m13/assistent-format-1205` @e03b2fb15c: normal case, line icons; the codes « 100 SI » stay |
| V9 | Josan-Assistent 390 | page 29 531 px tall, of which 14 879 px is the question catalogue (19 domains, all expanded) | `smart/components/KatalogSchirm.jsx` | M13 | **fixed** @e03b2fb15c: each domain is a closed `<details>` (title + count), a search opens them; no frame inside a frame (owner 03.11, scrollFein.js l.86-95). Page 4 892 px at 390, 3 433 at 1280 |

## Proof (LN V6)
- `src/__tests__/m13-audit-ln-1205/ln-rechnungen-titel-browser.test.js` (Chromium 390, light and dark, exact map, md5 checked): measures the position of « A » and « N » in « A‑Nummer ».
  - RED on the base title: 2 failures (« Nummer » at y=422, « A- » at y=402).
  - Green 3/3 at 2b64784596, in UTC and in Berlin.

## Captures (exact map ef46ff04285f), `captures/`
- `vorher-*` (afd5b1e51c) and `nachher-*` (2b64784596): TODO and LN Rechnungen, at 390 and 1280, light and dark.
- 0 ModulKopf, 0 overflow, before and after (`nachher-befunde.json`).

## Proof (TODO)
- `src/__tests__/m13-audit-ln-1205/todo-format-browser.test.js` (Chromium, exact map in `fixtures/`, md5 checked):
  - checks no display emoji, no CAPITALS titles, no italics, and at 390 the Vorschlag on one line;
  - RED on afd5b1e51c (27 emoji…), green on ea13800001 (UTC).
- `mod-todo-1111`: « STORNIERT / VERWORFEN » → « Storniert / verworfen » (same bin, same words).
- TodoEcke / AufgabePanel / ErinnerungenSenden are edited without shifting lines (the day and pinned benches cite line numbers).

## F3 josan.vorwarnen — m13/josan-vorwarnen-1205 @43c598c322 (M3 08:20Z)
- App.jsx: l.115 (import, same line), l.5218 (3rd argument of `bandMitVorwarnen`, statement starting at l.5216), l.5683 (`vorwarnZeilen`). Line-neutral.
- Sources: `modules/assistent/vorwarnQuellen.js`, which reads the NK register from the react-query cache (NK_QK, same read as Abweichungen) → `kennzahlenQuellen` (existing producer audit/parcours.js) → « Rückstand » line for qm / chefin / verwaltung.
  - `anomalie` and `wachen` stay `null`: there is no producer in the app.
  - ArbZG is untouched (planung:arbzg_streng = aus).
- Bench `vorwarnen-lage-browser` (Geschäftsführung, 1 overdue NK): RED on afd5b1e51c (0 lines), green after.
- Unit bench `vorwarnQuellen` 5/5. Both pass in UTC and in Berlin.
- Captures `captures/vorher-f3-lage-*` (afd5b1e51c) and `nachher-f3-lage-*` (43c598c322).

## Proof (Assistent V8/V9)
- `assistent-format-browser` (390, light and dark, exact map): RED on afd5b1e51c (16 labels in CAPITALS); green 3/3 in UTC and in Berlin.
- Captures `vorher-josan-2-*` / `nachher-josan-2-*`.
- Note: the 🔗 « Link kopieren » in the global header is not the Assistent's and is left as-is.
