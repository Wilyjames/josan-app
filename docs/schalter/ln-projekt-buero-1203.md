# Schalter `ln:projekt_buero_1203` — Projekt « Infrago Büro » (Los OF-1, reine Scheibe)

03.12.2026, M9, Branche `m9/offenbach-of1-1203`. Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md` (OF-1, Ergänzung 5).
Standard AUS (Schlüssel fehlt). Der Client liest ihn (`schalterAn`); die Migration 20261203000700 liest ihn NICHT
(nur ihr Inverse, 55000). Seit 20261203004300 (LN-Nummer) liest ihn auch der Server (`ln_nummer_an()`) — darum
EINE Zeile in `ETAT-CIBLE.json` (Migration 20261203004300).

## Was diese Scheibe liefert (rein, kein Bildschirm, kein Server)
- `src/modules/ln/projektBuero.js`: `lnProjektBueroAn` / `lnProjektBueroSetzen` (Bank); `istBueroProjekt`
  (`ln_modus === 'infrago_buero'`, nicht archiviert); `bueroProjekteFuer` / `gehoertZuBueroProjekt` (Einsatz oder
  Kasten, über `gehoertZuProjekt`); `unterschriftVorFreigabe` (Standard ja); `bueroFreigabeErlaubt`.
- `src/lib/lnwInfragoBuero.js`: `INFRAGO_BUERO_UNTERSCHRIFTEN` (Zone `sakra` → Profilzone `ln_management`
  « Für die Richtigkeit: LN-Management », lnb/chefin/master; Zone `auftraggeber` und ihre Blockschrift entfernt;
  Blockschrift = Firma + Funktion) und `INFRAGO_BUERO_FELDER` (dasselbe PDF-Rechteck wie die Sakra-Zone).

## AUS
Alle Funktionen antworten wie heute: kein Projekt gezielt, Freigabe frei. `INFRAGO_UNTERSCHRIFTEN` und
`UNTERSCHRIFT_FELDER` sind unverändert (Bank prüft es). Rückweg: Schlüssel entfernen.

## Scheibe DB + Schirm (Branche `m9/offenbach-of1-db-1203`)
- Migration `supabase/migrations/20261203000700_ln_projekt_buero.sql`:
  - `public.projekte`: Spalten `ln_modus text null` (+ CHECK `null | 'infrago_buero'`) und
    `unterschrift_vor_freigabe boolean null` (null = ja). Die Tabelle ist die TOTE relationale Kopie (Q7,
    20261104100000: anon/authenticated ohne Rechte) — Rechte unverändert, kein GRANT.
  - Die Wahrheit ist `state:projekte` (app_state). Garde `trg_18d_ln_projekt_buero_felder` (BEFORE INSERT OR
    UPDATE, Schlüssel `state:projekte` / `demo:state:projekte`, SECURITY DEFINER, `search_path = ''`): eine
    Sitzung authenticated/anon OHNE `hat_recht('sonder.vollzugriff')` (Leitung: master, chefin), die einen der
    zwei Felder eines Projekts setzt, ändert, leert oder mit einem neuen Projekt mitbringt → 42501. Alles
    andere wie heute (Schnellweg: kommt keiner der beiden Feldnamen vor, wird nichts geparst). Upsert wird
    gegen die bestehende Zeile geurteilt. Entfernen eines Projekts wird hier nicht geurteilt. Ohne Schlüssel
    aktiv (schützt auch unter AUS; heute schreibt niemand diese Felder). Kein neues Recht.
  - Probe (`dokumente_probe_wachen_angleichen`) angeglichen. Inverse
    `supabase/rollback/20261203000700_ln_projekt_buero_inverse.sql` (nie automatisch; 55000 solange der
    Schlüssel `an` ist; entfernt Garde + Funktion, die Spalten bleiben).
- Schirm: `src/modules/projekte/components/ProjektLnModus.jsx`, im Projektdetail von `ProjekteBereich.jsx`
  nach dem SOLL, NUR unter `lnProjektBueroAn()`: Select „LN-Modus“ (Standard / Infrago Büro (Offenbach)) und
  Kästchen „Unterschrift vor Freigabe erforderlich“ (Standard angehakt = null). Schreiben nur Leitung
  (`istAdmin`), sonst lesend mit Hinweis. Weg: `projekteRepository.aendern` (bestehende Tür).
  AUS = Schirm byte-gleich (Bank `of1-projekt-ln-modus-schirm`).
- Bänke: `src/modules/ln/__tests__/of1-projekt-buero-db-pglite.test.js`,
  `src/modules/projekte/__tests__/of1-projekt-ln-modus-schirm.test.jsx`.
- Papierkorb (Entscheid des Koordinators, streng): ein Projekt MIT Einstellung kommt nur durch die Leitung
  zurück. `papierkorbLesen` liest zusätzlich `daten->>ln_modus` / `daten->>unterschrift_vor_freigabe`
  (sonst null); `PapierkorbAnsicht` lehnt vor dem Aufruf ab, wenn die Zeile ein Büro-Projekt ist und das Profil
  kein `sonder.vollzugriff` hat, und übersetzt einen 42501 der Garde: « Nur die Leitung kann ein Büro-Projekt
  (Offenbach) wiederherstellen ». Projekte ohne diese Felder und alle anderen Domänen: wie heute.
  Bänke: `src/__tests__/of1-papierkorb-1203/of1-papierkorb-buero-projekt.test.jsx` + Papierkorb-Teil der pglite-Bank.
- Keine Projektdaten gesät: die 4 Offenbach-Projekte trägt ein Mensch über den Projekte-Schirm ein.

## Scheibe LN-Nummer (Branche `m9/offenbach-of1-db-1203`)
Nummer `<Buchstabe>-<JJJJ>-<NNNN>`, z. B. `F-2026-0001`. Zähler je Projekt und Jahr, bei der LN-Vorbereitung
gezogen, nie wiederverwendet, ohne Doppel bei Gleichzeitigkeit; neues Jahr → wieder `0001`.
- Migration `supabase/migrations/20261203004300_ln_nummer.sql` (20261203000700 unverändert):
  - Tabelle `public.ln_nummer_zaehler (projekt_key text, jahr int, n int)`, PK `(projekt_key, jahr)`; RLS an,
    keine Policy; `revoke all` public/anon/authenticated, `grant select` service_role (Muster `nummern_zaehler`).
  - `public.ln_nummer_ziehen(p_projekt_key text, p_jahr integer) returns integer` — SECURITY DEFINER,
    `search_path = ''`; AUS → 55000 (nichts geschrieben); ohne Sitzung oder ohne `schreiben.ln` → 42501;
    Form/Jahr (2000–2999) → 22023; kein Büro-Projekt mit Buchstabe in `state:projekte` → P0002; dann
    `insert … on conflict (projekt_key, jahr) do update set n = n + 1 returning n`. EXECUTE: authenticated,
    service_role (Muster `nummer_ziehen`). `ln_nummer_an()` nur service_role.
  - Buchstabe des Projekts: Feld `ln_buchstabe` im Projekt (`state:projekte`, neben `ln_modus`). Neue Garde
    `trg_18e_ln_buchstabe` (BEFORE INSERT OR UPDATE, `state:projekte` / `demo:state:projekte`, DEFINER,
    `search_path = ''`, Probe angeglichen): ohne `sonder.vollzugriff` setzen/ändern/leeren → 42501; nicht genau
    EIN Großbuchstabe A–Z → 22023; derselbe Buchstabe bei zwei Büro-Projekten (archivierte mitgezählt: ihre
    Nummern gibt es) → 23505 (nur ein NEUES Doppel). Liest den Schlüssel nicht (schützt auch unter AUS).
  - Inverse `supabase/rollback/20261203004300_ln_nummer_inverse.sql` (nie automatisch; 55000 solange der
    Schlüssel `an` ist; entfernt Garde und Funktionen; die Zählertabelle BLEIBT — eine Nummer kommt nie wieder).
- Rein: `src/modules/ln/lnNummer.js` — `lnNummerFormat(b, jahr, n)` → `F-2026-0001`; `lnNummerParse(s)`;
  `buchstabeVorschlag(projekt)` (Mühlberg/Frankfurt F, Kaiserlei K, Ledermuseum L, Marktplatz M; titel/name/ort/
  baustelle, ohne Groß-/Kleinschreibung); `buchstabeGueltig(b, projekte, projektKey)`; `lnMailBetreff(nr)` →
  `[LN F-2026-0001]` (OF-2); `lnNummerNoetig(rec)`, `lnNummerUebernehmen(neu, alt)`; async
  `lnNummerZuteilen(supabase, projektKey, jahr)` → `{ ok:true, n }` | `{ ok:false, grund:"aus" }` (AUS: kein
  Aufruf) | `{ ok:false, grund:"fehler", code, message }` (wirft nie).
- Vertrag für den Aufrufer (PDF / Vorbereitung): einmal ziehen, auf dem LN speichern:
  `rec.lnNummer = lnNummerFormat(projekt.ln_buchstabe, jahr, r.n)`. Eine neue Version des LN behält die
  Nummer (`lnNummerUebernehmen(neu, alt)`), es wird nie ein zweites Mal gezogen (`lnNummerNoetig`).
- Schirm: in `ProjektLnModus.jsx`, nur für ein Büro-Projekt, Feld „LN-Buchstabe“: vorbelegt mit dem
  gespeicherten Buchstaben, sonst mit dem Vorschlag (markiert „noch nicht gespeichert“) — geschrieben wird nur
  mit „Buchstabe speichern“ (Leitung), Doppel/Form vorher abgelehnt. `ProjekteBereich.jsx` bleibt unberührt:
  die Projektliste für die Doppel-Prüfung kommt aus dem Cache `PROJEKTE_QK` (Server prüft ohnehin, 23505).
- Bänke: `src/modules/ln/__tests__/of1-ln-nummer-format.test.js`, `of1-ln-nummer-zaehler-pglite.test.js`,
  `of1-ln-buchstabe-garde-pglite.test.js`, `of1-ln-buchstabe-schirm.test.jsx`.

## Scheibe Nummern-Journal (Branche `m9/of1-nummer-1204`, Los « of1-nummer », M3 vor dem Einschalten)
Trous acceptés (décision M3 04.12) : le numéro identifie le LN, ce n'est pas une facture ; chaque tirage est
journalisé (projet, année, n, qui, quand, LN reçu ou perdu).
- Migration `supabase/migrations/20261204000100_ln_nummer_journal.sql` (20261203004300 unverändert):
  - Tabelle `public.ln_nummer_journal (projekt_key text, jahr int, n int, gezogen_von uuid, gezogen_am timestamptz
    default now(), ln_id text null)`, PK `(projekt_key, jahr, n)`; RLS an, keine Policy; `revoke all`
    public/anon/authenticated, `grant select` service_role; Klasse `betrieb` (Muster `ln_nummer_zaehler`).
  - `ln_nummer_ziehen(text, integer)` neu definiert: Körper von 20261203004300 IDENTISCH + ein Insert ins Journal
    (`ln_id` null, `gezogen_von = auth.uid()`) in derselben Transaktion wie der Zähler. Auch ein direkter Aufruf
    (lnb/chefin/master) steht also im Journal.
  - `ln_nummer_zuordnen(p_projekt_key text, p_jahr integer, p_n integer, p_ln_id text) returns boolean` —
    SECURITY DEFINER, `search_path = ''`; AUS → 55000; ohne Sitzung / ohne `schreiben.ln` → 42501; Form → 22023;
    nie gezogen → P0002; setzt `ln_id` nur wenn null; gleiche `ln_id` → true (idempotent); andere → 23505.
    EXECUTE wie `ln_nummer_ziehen` (authenticated, service_role).
  - « Verloren » = Journalzeile mit `ln_id` null. Lesefunktion für die Leitung:
    `ln_nummer_verloren(p_projekt_key text default null, p_jahr integer default null)` → (projekt_key, jahr, n,
    gezogen_von, gezogen_am); SECURITY DEFINER, nur lesend; ohne `sonder.vollzugriff` → 42501; AUS → 55000.
    Eine sehr junge Zeile (Sekunden) kann eine laufende Geburt sein. Dieselbe Abfrage für den Betrieb (service_role):
    `select projekt_key, jahr, n, gezogen_von, gezogen_am from public.ln_nummer_journal where ln_id is null order by 1, 2, 3;`
  - Inverse `supabase/rollback/20261204000100_ln_nummer_journal_inverse.sql` (nie automatisch; 55000 solange der
    Schlüssel `an` ist; entfernt `ln_nummer_zuordnen` / `ln_nummer_verloren`, setzt den Körper von
    `ln_nummer_ziehen` aus 20261203004300 zurück; das JOURNAL bleibt). Vor dem Inverse von 20261203004300 spielen.
- Client: nach einer ERFOLGREICHEN Geburt mit Nummer ruft `dokumentAblage.nachfuehren` (ablage.js, gleiche Zeile
  wie das Speichern) `lnNummerZuordnen(dok)` des Aufrufers; planFolger und LnwTab geben `lnNummerNachGeburt`
  (lnNummerBruecke.js) mit, das die gezogene Nummer kennt und `lnNummerZuordnen(supabase, projekt, jahr, n, dok.id)`
  (lnNummer.js, AUS: kein Aufruf, wirft nie) aufruft. Scheitert die Geburt oder die Zuordnung, bleibt die Nummer
  « verloren » im Journal — kein Neuversuch, keine Wiederverwendung.
- Bänke: `src/modules/ln/__tests__/of1-ln-nummer-journal-pglite.test.js`,
  `src/lib/dokument/__tests__/of1-nummer-zuordnen-1204.test.js`.

**Revue M3 train2 (04.12), zur Kenntnis genommen:**
- `ln_nummer_zuordnen` prüft nur `schreiben.ln`. Jeder Inhaber dieses Rechts kann eine FREIE Nummer (`ln_id` null) an eine beliebige `ln_id` hängen. Eine schon zugeordnete Nummer bleibt fest (23505). Das ist so angenommen: Das Journal ist eine Spur, keine Berechtigungsgrenze, und die Nummer auf dem Dokument selbst ändert sich dadurch nicht.
- Die Zuordnung nach der Geburt wird nicht mehr abgewartet (`void`, `ablage.js`). Ein langsamer RPC verzögert weder Schnappschuss, Invalidierung noch Spur. Antwortet er nie, bleibt die Nummer « verloren ».

## Offen (spätere Scheiben)
Vorbereitung im planFolger, Gabarit-Wahl beim PDF-Füllen, Freigabe-Garde im LN-Manager.

