# sakra:ist_projektion_1122

**Wo:** `app_config.read_from["sakra:ist_projektion_1122"]` — nur der Wert `"an"` schaltet ein. Standard: **AUS**.
**Migration:** `supabase/migrations/20261122190000_sakra_ist_projektion.sql` (vom Autor NIE ausgeführt — Staging zuerst).
**Rückweg komplett:** `supabase/rollback/20261122190000_sakra_ist_projektion_inverse.sql`.
Eintrag in `docs/schalter/ETAT-CIBLE.json` (der Schalter wird von einer Migration gelesen).

## Der Befund (Datenschutz, Konstat n°585)

Ein Sakra erhält über `app_state_ma_ist_sicht` (20261106120000, Sakra-Zweig) für jede Zelle eines Kollegen SEINER Schicht
(gleicher Block, gleicher Tag) den GANZEN Ist-Eintrag: `von, bis, pause, plan, st, maId, ts`,
`geprueft { von, rolle, am }` (WER vom Lohn-Management geprüft hat) und `meldung { von, bis, wer, ts }` (WER gemeldet hat).
Gemessen in `src/__tests__/m3-constat-585-sakra` unter allen Kombinationen von
`sakra:conf2_team_projektion_1122` und `sakra:grund_neutral_1122`: keiner der beiden Schalter reduziert `state:ist`.

## Was der Sakra braucht (EXT-20: er schreibt die Ist-Zeiten seiner Schicht)

| Feld | bleibt unter AN | gelesen von |
|---|---|---|
| `von`, `bis`, `pause` | ja | `zeitbefund/repository.js` istSetzen (erwartete Zelle), Zeiterfassung (Spanne) |
| `plan`, `st`, `ts` | ja | `zeitbefund/adapter.js` (Soll netto, Abgleich, Zeitstempel) |
| `maId`, `zugeordnet` | ja | istSetzen / `istMaIdFuer` (Person der Zelle) |
| `name` | ja | `adapter.js` istGehoertZu (`zeitbefund:ist_folgt_person`, in Produktion AN): ein Eintrag OHNE `maId` gehört nur der Person dieses Namens — ohne `name` bekäme der neue Inhaber einer umbesetzten Zelle den Eintrag des alten (L25). Der Sakra sieht diesen Namen ohnehin im Plan. (Review M8) |
| `geprueft` | nur `{ am }` | `maRecht.js` istGeprueft: nur die EXISTENZ des Objekts (Zelle nur lesend, Chip „✓ geprüft") |
| `meldung` | nur `{ von, bis, ts }` | Zeiterfassung „Ist (Sakra/Team)" / Chip „korrigiert" |
| `geprueft.von`, `geprueft.rolle`, `geprueft.wer`, `meldung.wer`, jedes andere Feld | **nein** | von keinem Sakra-Schirm gelesen |

## Alle Leser der `state:ist`-Einträge im Client (Durchsicht nach Review M8)

Felder, die irgendein Schreiber setzt: `von, bis, st, ts, plan, pause, maId, name, zugeordnet, geprueft, meldung`
(`MaPlan.jsx` saveIst: `von, bis, st, ts, plan, maId, name`; `zeitbefund/repository.js` istSetzen: `von, bis, st, maId, zugeordnet, ts, plan, pause, geprueft, meldung`;
RPC `ist_person_zuordnen`: `maId, zugeordnet`). Alle stehen auf der Liste; es fallen nur Unterfelder:

| Unterfeld | Leser im Client | in einer Mitarbeiter-/Sakra-Sitzung gelesen? |
|---|---|---|
| `geprueft.von`, `geprueft.rolle` | keiner für `state:ist` (`lohn/buero.js`, `BueroTab.jsx`, `LeitstandAnfragen.jsx` lesen `geprueft.von` ANDERER Speicher: Bürotage, Tankanfragen) | nein |
| `meldung.wer` | `Zeiterfassung.jsx` l. 1159 („durch …"), nur wenn `sicht !== "sakra"` (Lohn-/Dispo-Sicht) | nein |
| `meldung.von`, `meldung.bis` | `Zeiterfassung.jsx` l. 1120 | ja → bleiben |
| `geprueft` (Objekt da?) | `maRecht.js` istGeprueft, `istOhnePerson.js` (`!!v.geprueft`) | ja → `{ am }` bleibt ein Objekt |
| `name` | `adapter.js` istGehoertZu | ja → bleibt |
| `maId`, `zugeordnet` | `istMaId.js`, `istOhnePerson.js`, `repository.js` | ja → bleiben |
| `von, bis, pause, st, plan, ts` | `adapter.js` istBrancheVon, `MaPlan.jsx`, `durchfuehrung/differenz.js`, `maIstAnzeige.js` | ja → bleiben |

Die Projektion gilt nur für Mitarbeiterkonten (Sakra): Lohn, Statistik, Dispo lesen `state:ist` weiter ganz.

## AUS / AN

- **AUS** (Standard): die Ausgabe von heute, Byte für Byte (Bank ①).
- **AN**: 
  - der Sakra behält SEINE eigenen Einträge ganz;
  - die Einträge der Kollegen seiner Schicht werden auf die Tabelle oben reduziert; ein Eintrag, der kein Objekt ist, wird `null` (fail-closed);
  - ein Mitarbeiter behält SEINE Ist-Einträge ganz (Bank ③);
  - WER WELCHE Zellen bekommt, ändert sich nicht (das WHERE der Funktion ist unberührt) — nur FELDER fallen weg.

## Schreiben (EXT-20) — nichts geht verloren

`app_state_eigen_schreiben` mischt den zurückgeschickten Teil Feld für Feld ein (`app_state_ma_einblenden`):

- eine Kollegen-Zelle, die der Sakra unverändert (reduziert) zurückschickt, bleibt in der Datenbank GANZ (Bank ④a);
- eine Zelle, die er neu schreibt, wird gesetzt wie heute; ein Feld, das er nicht sieht, wird durch sein Schreiben nicht entfernt (Bank ④b);
- eine GEPRÜFTE Zelle bleibt für ihn nur lesend (42501, `trg_15z`, unverändert — Bank ④c).

Keine Lohnberechnung, kein neues Recht, kein Trigger, keine Tabelle, keine Daten berührt.

## md5 der Funktion (`md5(pg_get_functiondef('public.app_state_ma_ist_sicht(text,jsonb,text,text)'::regprocedure))`)

| | md5 |
|---|---|
| VOR der Migration (alle Migrationen von fd93c08627) | `15f86e85bec3c6c38c20aab35f0f0d6b` |
| NACH der Migration | `daa3dda3743aeda0e656263807956608` |

**Vor dem Setzen in Staging / Produktion den md5 VOR prüfen — bei Abweichung STOPP.** Die Pfropfung zählt ihre drei Anker selbst
(≠ 1 → Exception, nichts wird geändert); zweimal gespielt: nichts ändert sich.

## Einschalten (Staging zuerst; Datei setzen, DANN)

```sql
update public.app_config set value = value || '{"sakra:ist_projektion_1122":"an"}'::jsonb where key = 'read_from';
```

R9 Staging: als Sakra die Zeiterfassung „mein Team" öffnen, eine Ist-Zeit eines Kollegen eintragen, eine eigene ändern;
als Lohn-Manager prüfen, dass `geprueft` und `meldung.wer` der Kollegen unverändert in der Datenbank stehen.

## Rückweg — WICHTIG

```sql
update public.app_config set value = value - 'sakra:ist_projektion_1122' where key = 'read_from';
```

**Gemessenes Risiko beim Zurückschalten (Bank ⑧):** hält ein Sakra-Gerät noch einen unter AN gelesenen (reduzierten) Teil im Speicher
und schreibt damit, NACHDEM der Schalter aus ist, dann gilt der reduzierte Teil als „seine Änderung":

- steht in seiner Schicht eine GEPRÜFTE Kollegen-Zelle → das Schreiben wird abgelehnt (42501), nichts geht verloren, bis er neu geladen hat;
- steht dort KEINE geprüfte Zelle → das Schreiben geht durch und `meldung.wer` (und unbekannte Felder) der Kollegen-Zellen seiner Schicht werden in der Datenbank entfernt.

Deshalb: **nicht ohne Grund zurückschalten**; wenn doch, die Sakra-Geräte neu laden lassen (oder `state:ist` einmal neu schreiben lassen, damit die Geräte neu lesen).
Dasselbe Muster gilt für n°81 (`sakra:conf2_team_projektion_1122`). In Richtung AUS → AN besteht das Risiko nicht (der volle Teil wird Feld für Feld identisch zurückgeschrieben).

## Zusammenspiel

Unabhängig von `sakra:conf2_team_projektion_1122` (P) und `sakra:grund_neutral_1122` (G). Für den vollständigen Schutz der Sakra-Sicht: P + G + dieser Schalter.

## Beweise

- `src/__tests__/hf-sakra-ist-projektion-1122/sakra-ist-projektion-pglite.test.js` — 21 Prüfungen (AUS = vorher, AN lesen, MA, Schreiben, Werte des Schalters, md5 / wiederholbar / invers / ACL, fail-closed, Rückweg gemessen). Rot ohne die Migration (Commit davor).
- `src/__tests__/m3-constat-585-sakra/projektion-felder-pglite.test.js` — benanntes Delta: ohne den Schalter bleibt die Fuite (`it.fails`), mit ihm besteht der strenge Test.
