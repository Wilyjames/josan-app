# `netz:frist_mindest_1208` — Schalter `netz:frist_mindest_1208` — Mindest-Frist für die Übergangszeit

08.12.2026, M3-DF (Branche `m3/fuhrpark-dedup-frist-1208`, Basis `b27562e58a`). `read_from`, nur **Server**. Standard **AUS**.
Migration `20261208021000_netz_frist_mindest.sql`, Inverse `supabase/rollback/20261208021000_netz_frist_mindest_inverse.sql`.
Voraussetzung: `20261201001000`, `20261130198200`, `20261130132000`.

## Auftrag (Eigentümerin, 08.12)
« Die Verteilung soll eine hohe Frist lassen — noch arbeiten nicht alle zu 100 % in der App. » Die Schritt-Fristen (oft 1–2
Werktage) lösen Erinnerung → Vertretung → Leitung → GF und « Aufgabe eskaliert » bei Personen aus, die noch nicht in der App sind.

## Regel
**Frist effektiv = max(Frist des Schritts, Berliner Tag der Öffnung + N Tage)**. N aus `app_config` Schlüssel
`netz_frist_mindest` → `{ "tage": N }` (1…60; fehlt / ungültig: **14**, Entscheidung M3) — ohne Code änderbar.

## Wo
1. **Vorgänge des Motors** (herkunft `motor` **und** `dossier`). Der Motor (`netz_motor_ticken`) liest `frist` aus der Tabelle;
   er wird von einer anderen Branche gerade neu definiert — ihn zu kopieren hätte sie bei der Pose überschrieben. Darum wird die
   Frist **geschrieben, journalisiert, umkehrbar**:
   - Auslöser `netz_frist_mindest` (BEFORE INSERT / UPDATE von frist, eroeffnet_am, stand): AN → ein geöffneter oder wieder
     geöffneter Vorgang erhält die effektive Frist (Journal « neu »); AUS → Zeile unverändert.
   - Bereits offene: `netz_frist_mindest_anwenden(p_trocken)` (GF oder service_role / Pose). `true` = **Zählung**, nichts
     geschrieben. `false` (AN nötig, sonst 55000): Frist angehoben (Journal « bestand »), und die schon **geplanten**
     Erinnerungen des Motors auf der alten Frist (`erinnern` wartet / vorgeschlagen, real) werden `hinfaellig` (Journal
     « aktion »). Die Stufen 1→2→3→4 (Erinnerung, Vertretung, Leitung, GF) laufen ab der effektiven Frist.
   - `netz_frist_mindest_zurueck()` (gleiche Wache; 55000 solange AN): stellt **genau** die journalisierten Werte her (ein seither
     geänderter Wert wird nicht angefasst).
2. **Aufgaben der Ketten-Schritte** (`state:koordination`, id `kette:funktion_folge:…:folge_<n>[:teil_<k>]` — die Schritt-1-Aufgaben,
   denen die Dossier-Vorgänge folgen): **berechnetes Lesen**, nichts wird umgeschrieben (`netz_frist_mindest_aufgabe`,
   Öffnung = `createdAt`). Zwei Rümpfe von vorher + Zeilen « -- lot FM » (ohne Wirkung bei AUS):
   - `aufgabe_eskalation_soll`: « Aufgabe eskaliert » (Poseur + GF) erst **nach** der effektiven Frist (vorher: 24 h nach der
     Pose); der Text nennt die effektive Frist. Nicht mehr fällige lebende Eskalationen zieht `aufgabe_eskalation_fuehren` wie
     immer zurück (`zurueckgezogen_am`, nie gelöscht; eine zurückgezogene Eskalation lebt nach der Regel von 20261130133000 nicht
     wieder auf — auch nicht, wenn der Schlüssel später AUS geht).
   - `notify_auto_taeglich_soll`: « Aufgabe überfällig / heute fällig » zur effektiven Frist.
   - « Mein digitaler Zwilling » zeigt die effektive Frist (Los `zwilling:mein_profil_schritte_1208`, Migration 021500).
   Noch die **rohe** `deadline` zeigen: die Koordinations-Listen im Browser (nur Anzeige, keine Glocke).
3. **Dossier-Vorgänge eine Stufe voraus** (Migration `20261208022000_netz_dossier_frist_vorgaenger.sql`, gleicher Schlüssel,
   nach 20261208010500 und 021000, vor 20261208023000). In Phase ⓕ von `netz_motor_ticken` (Rumpf von 010500 **am Byte** mit
   seinen Zeilen « -- lot EF » + drei Zeilen « -- lot DF »), nur **gelesen**, nichts geschrieben: ein Vorgang herkunft
   `dossier`, nr > 1, dessen Aufgabe des **vorigen** Schritts (`…:folge_<n-1>` oder ihre `:teil_<k>`) noch **offen** ist,
   eskaliert nicht (keine Erinnerung, Vertretung, Leitung, GF). Sind alle zu, gilt als Frist: Werktage des Schritts ab dem
   Berliner Tag des Schließens (`erledigtAm`, sonst `updatedAt`), dann die Mindest-Frist (14 T) — die Stufen laufen ab dort.
   Gesetzlicher Schritt oder Aufgabe nicht gefunden: Frist der Tabelle wie gestern. AUS: v_df bleibt null (Bank: am Byte).

## Lohn, Geld, gesetzliche Fristen
- Lohn- und Geld-Schritte erhalten die effektive Frist wie alle; ihre **Stufe** (`netz_motor_stufe`) und ihre **Wache**
  (`netz_motor_schutz`, Klassen, Lohn-Wache) ändern sich **nicht** — keiner dieser Rümpfe wird berührt. Keine Lohnberechnung,
  keine Lohn-Tabelle gelesen.
- **Gesetzliche Fristen werden nie verlängert** (feste Liste `netz_frist_ausnahme`; erweiterbar mit
  `netz_frist_mindest.ausnahmen_zusatz: ["ablauf#nr", …]`, nicht verkürzbar):

| Schritt | Grund |
|---|---|
| abwesenheit_ersatz #1 Krankmeldung / AU anfordern | EFZG § 5 |
| arbeitsunfall #1 Unfallmeldung | SGB VII § 193 / DGUV V1 |
| arbeitsunfall #3 Unfallanzeige an die BG | SGB VII § 193 (3 Tage) |
| austritt #7 Abmeldung Sozialversicherung | SGB IV § 28a / DEÜV |
| austritt #8 Endabrechnung, Arbeitspapiere | GewO § 109, SGB III § 312 |
| neueinstellung #2 Anmeldung Sozialversicherung | SGB IV § 28a (Sofortmeldung) |
| monatsabschluss_lohn #1 Einsatztabelle des Monats | MiLoG § 17 / ArbZG § 16 (7 Tage) |
| monatsabschluss_lohn #5, #6 Lohnabrechnung, Lohnzahlung | MiLoG § 2 (Fälligkeit) |
| monatsabschluss_lohn #7 Lohnjournal Steuerberater | EStG § 41a (10.) |
| wochenplan_bestaetigung #5 Schichtverfolgung | ArbZG § 16 / MiLoG § 17 |
| steuer_finanzamt #1, #4 Einspruchsfristen | AO § 355 |
| ust_bwa #2, #4 Umsatzsteuer-Voranmeldung | UStG § 18 (10.) |
| jahresabschluss #5, #6 | HGB § 264 / AO § 149 |
| strafzettel #4 Anhörungsbogen | OWiG § 55 |
| fahrzeug_schaden #3 Schadenmeldung Versicherung | VVG § 30 / AKB |
| fahrzeug #3 Fahrten bis zum TÜV absichern | StVZO § 29 |
| ausschreibung_angebot #6 Angebotsabgabe | VgV / VOB/A (externe feste Frist) |
| unterkunft_auszug #3 Kündigung Mietvertrag | BGB §§ 573c, 580a |

  Grenzfälle (nicht in der Liste, bitte entscheiden): `fuehrerschein_kontrolle #1` (Halterpflicht, StVG § 21, ohne feste Frist),
  `sicherungsplan #3` Betra (Vorlaufzeit des Netzbetreibers), `urlaub_antrag` (keine gesetzliche Frist).

## Zählung Prod (08.12, nur Lesen, N = 14)
- **Vorgänge**: 38 offen → **38** Fristen angehoben (motor 8, dossier 30; nach dem Bereinigen der 4 Doppel: 34). Pro Profil:
  Fuhrpark 16, Verwaltung 9, Einsatzleiter 7, LN 2, Kraftstoff 2, Material 1, Teile LN+QM 1. Keiner auf einem gesetzlichen
  Schritt. Überfällig heute: 11 → **0**. Geplante Erinnerungen, die fallen: **5**.
- **Ketten-Aufgaben**: 30 offen → **19** Fristen effektiv später (fahrzeug_nehmen #1, fahrzeug_schaden #1,
  projekt_controlling #1); **11 gesetzlich unverändert** (abwesenheit_ersatz #1 Krankmeldung 9, monatsabschluss_lohn #1 2).
  Überfällig: 19 → 1. « Aufgabe eskaliert » für Ketten-Aufgaben heute fällig: 60 → **22** (nur die gesetzlichen, je Poseur + GF).
  « Aufgabe überfällig / heute fällig »: 28 → 10.
- **Dossier-Vorgänge voraus** (022000): 30 offen, nr > 1 (fahrzeug_nehmen #2 13, abwesenheit_ersatz #2 9, fahrzeug_schaden #2 5,
  monatsabschluss_lohn #2 2, projekt_controlling #2 1); vorige Aufgabe gefunden 30, **offen 30 → keine Eskalation**; zu 0;
  nicht gefunden 0; keiner gesetzlich. Lohn #2: es fällt nur eine Erinnerung weg, kein Betrag, keine Lohn-Tabelle.

## Lieferzustand: AN (Regel der Eigentümerin vom 08.12)
Entschieden (statt « nach Entscheidung »): N = 14; die drei Grenzfälle oben werden **verlängert** (keine gesetzliche Frist);
die Liste der gesetzlichen Schritte ist die obige. **Lohn**: kein Lohnbetrag ändert sich unter AN — es ändern sich nur Fristen
und Erinnerungen von Ablauf-Schritten; keine Lohn-Tabelle wird gelesen, keine Lohnberechnung berührt; die Lohn-Schritte mit
gesetzlicher Fälligkeit (Monatsabschluss #1, #5, #6, #7) bleiben unverändert.

```sql
-- Allumage (Prod, nach 20261208021000 und NACH dem Bereinigen von netz:vorgang_eindeutig_1208)
insert into public.app_config (key, value) values ('netz_frist_mindest', '{"tage": 14}'::jsonb)
  on conflict (key) do nothing;
insert into public.app_config (key, value) values ('read_from', '{"netz:frist_mindest_1208": "an"}'::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value;
select public.netz_frist_mindest_anwenden(true);    -- Zählung: vorgaenge.aendern = 34 (nach Bereinigen), erinnern 5; aufgaben.aendern = 19
select public.netz_frist_mindest_anwenden(false);   -- hebt an und journalisiert
```
```sql
-- Retour (Reihenfolge wichtig: zuerst AUS, dann zurück)
update public.app_config set value = value - 'netz:frist_mindest_1208' where key = 'read_from';
select public.netz_frist_mindest_zurueck();
```
N ändern ohne Code: `update public.app_config set value = jsonb_set(value, '{tage}', '21') where key = 'netz_frist_mindest';`
(wirkt auf neue Vorgänge und auf die Ketten-Aufgaben sofort; für schon offene Vorgänge erneut `anwenden(false)`).

## Zurück
1. Schlüssel AUS → Ketten-Aufgaben und neue Vorgänge wie vorher (sofort). 2. `netz_frist_mindest_zurueck()` → Fristen und
Erinnerungen wie vorher. 3. Inverse nur falls nötig (55000 solange AN; zuerst die von 022000 (stellt ticken von 010500 her), dann 021500, dann 021000).

## Bank
`src/modules/tagesbericht/__tests__/netz-vorgang-frist-1208-pglite.test.js` (② AUS = Basis, ④ AN, ⑦ Dossier voraus, ⑥ Inverse).
