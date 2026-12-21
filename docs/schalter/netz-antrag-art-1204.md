# `netz:antrag_art_1204` — Schalter `netz:antrag_art_1204` (Server + Edge) — die ART eines Antrags erreicht die Glocke `antrag_neu`

04.12.2026, M10, Los T2 „Starter am Server sichtbar“ (Familie b). Migration `20261204200200_netz_antrag_art.sql`.
Standard **AUS** (Schlüssel fehlt in `read_from`). Inverse: `supabase/rollback/20261204200200_netz_antrag_art_inverse.sql`.

## Warum
Die Lage (`tagesbericht_netz_lage`) gibt von einer Glocke nur **Typ** und **Objekt-Id** weiter. `antrag_neu` sagt also nicht,
**welche Art** von Antrag kam. S05 (Krankmeldung → `abwesenheit_ersatz`), S08 (`urlaub_antrag`), S09 (`vorschuss`) und S10
(`mitarbeitergespraech`) tragen deshalb die Marke G1 (`serverPruefbar: false`) und erzeugen am Server nichts, auch nach „Ja“.

## G2 eingehalten: das Minimum, keine Gruppe „antrag“
Keine D2-Gruppe, die Anträge **liest**. Eine einzige Funktion `tagesbericht_netz_antrag_arten(p_ids text[])` gibt für die Ids,
die die Glocken des Laufs **schon nennen**, nur die **Art** zurück (`urlaub`, `krank`, `vorschuss`, `gespraech`, `sonstige`,
`tausch`). Sie entdeckt keinen Antrag (ohne Glocke keine Art) und liest pro Antrag nur zwei Schlüssel: `id`, `typ`.
**Nie** Status, Datum (von/bis), Betrag, Name, Grund, Datei. Quellen: `app_state` `state:antraege` und
`state:sonstige_antraege.antraege`; unlesbar = keine Art. Höchstens 500 Ids, Form `^[A-Za-z0-9_.-]{1,80}$`.
`service_role` allein, `security definer`, `search_path ''`, `stable` (kann nichts schreiben).

## Was der Schalter tut
- **AUS** (fehlt, „aus“, jeder Wert außer „an“): Die Edge ruft die Funktion nicht; `drahtKatalog(qeAn, t2)` gibt das Objekt von
  gestern zurück; die Glocken bleiben wie gestern. Ausgabe von `netzLauf` = gestern, Byte für Byte (Bank). Die Funktion selbst
  antwortet `{}`.
- **AN**:
  - Edge `netz-vorschlaege`: sammelt die Ids der Glocken `antrag_neu` (`antrag:<id>[:lohn|:gf|:p:<profil>]`), fragt die Art,
    hängt sie an (`antragArtAnwenden`) und nimmt den **Antrag** als Objekt (`antrag:<id>`): eine Glocke pro Profil macht nicht
    mehr mehrere Vorschläge. Fehler beim Lesen = Glocken von gestern, **keine** geratene Art (keine Verbindung mit `art` antwortet).
  - Katalog: S05, S08, S09, S10 ohne G1-Marke, mit der erwarteten Art (`krank`, `urlaub`, `vorschuss`, `gespraech`); der Kern
    filtert nach `art`.
  - Jeder Vorschlag: **Stufe ≤ 1** (Vorschlagen; CHECK `stufe between 0 and 1` in der Tabelle). Der Motor stuft
    `urlaub_antrag`, `abwesenheit_ersatz`, `vorschuss` als **paie** ein (`netz_motor_schutz`): nie ein automatischer Start.
  - Die Stufe kommt aus den Entscheidungen der Leitung: in D1 stehen S05, S08, S09 auf **0** (nur zeigen) — dann wird **nichts**
    geschrieben, bis die Leitung sie auf 1 setzt. S10 steht auf 1.

## Grenzen (bewusst)
- S10 „Gespräch **oder Sonstiges**“: ein Draht hat genau eine Art; `sonstige` startet S10 nicht (eigener Draht wäre ein
  späteres Los mit Entscheidung der Leitung).
- Eine zurückgenommene Krankmeldung mit **derselben** Id erzeugt keinen zweiten Vorschlag (Index `tun, ablauf_id, nr, anlass`).
- Der Inhalt des Antrags erscheint nie, auch nicht im Zähler.

## Kontrolle
`select public.tagesbericht_netz_antrag_arten(array['<id>']);` als service_role → `{ "<id>": "<art>" }`, sonst nichts.
Edge-Log: `zeilen`, keine Inhalte.

## Einschalten (M3)
1. Migration 20261204200200 einspielen (nach GO).
2. Edge `netz-vorschlaege` **neu verteilen** (`LAUF_VERSION` „netz-vorschlaege 2026-12-04.1“; Staging zuerst). Ohne
   Neuverteilung liest die alte Fassung den Schlüssel nicht (sicher: AUS).
3. `update public.app_config set value = value || '{"netz:antrag_art_1204": "an"}'::jsonb where key = 'read_from';`
4. Leitung: S05/S08/S09 am Bildschirm „Verbindungen“ auf Stufe 1 setzen, wenn sie Vorschläge will.

## Rücksprung
`value - 'netz:antrag_art_1204'` (nie DELETE): sofort AUS. Geschriebene Vorschläge bleiben (offen oder entschieden).
Inverse (nur von Hand, nur bei AUS — sonst Fehler 55000): Funktion fällt; keine Daten berührt.

## Bank
- `src/lib/zwilling/__tests__/netz-t2-starter-1204.test.js` (Konkordanz, AUS = gestern, Art allein, Stufe ≤ 1).
- `src/lib/zwilling/__tests__/netz-t2-starter-1204-pglite.test.js` (②: nur Art, kein Inhalt; Lauf AN; paie; ⑦ Rechte, Inverse; ⑧ Messung).
