# `netz:ende_fakten_1208` — Schalter `netz:ende_fakten_1208` — Endfakten der Schritte und Erinnerungen ohne erledigte Teile

08.12.2026, M3-NE (Branche `m3/netz-ende-fakten-1208`, Basis `c7856fce90` = Prod). `read_from`, nur **Server**. Standard
**AUS** bis zur Pose; **Lieferzustand = AN** (Regel der Inhaberin 08.12 : nichts wird ausgeschaltet geliefert — der Schlüssel
bleibt der Rückweg). Migration `20261208010500_netz_ende_fakten.sql`, Inverse
`supabase/rollback/20261208010500_netz_ende_fakten_inverse.sql`. Voraussetzung: `20261204201990` (Erledigt / Katalog),
`20261207070500` (Los 2 Teile, Rümpfe von Ticken und Ausführen), `20261207210500` (`netz_schritt_teile_erledigt`).
Audit der 53 Abläufe (07.12), Sockel S4 und S5. Bank: `src/modules/tagesbericht/__tests__/netz-ende-fakten-1208-pglite.test.js`.

## Die Fehler
- **S4**: die Geste im Fachmodul, die die Arbeit eines Schritts beendet, schließt den Schritt des Motors nicht. Der Katalog der
  Endbedingungen kennt 12 Glocken. **Beim Verdrahten gefunden**: eine End-Glocke wird auf **dasselbe Objekt** wie der Start
  des Ablaufs geprüft (ⓒ: `netz_motor_fakt_da('<quelle>', '<typ>:<Objekt des Starts>')`). Die Module benennen ihre Glocken aber
  anders als den Start (Start `uk-problem:<id>:<rolle>`, Ende `uk-problem-antwort:<id>`). Ohne **Zuordnung der Objekte** schließt
  eine End-Glocke nie etwas — das gilt auch für die meisten der 12 alten Einträge (z. B. `fz_protokoll` = Protokoll-Id).
- **S5**: die Erinnerung (Stufen 1–2) eines Schritts mit Teilen klingelt bei den Mitgliedern **aller** Teile, auch bei denen,
  deren Teil schon erledigt ist (`netz_teile_empfaenger` kennt den Vorgang nicht).

## AUS (fehlt, « aus », « AN », « true », leer)
Der Motor von vorher, **Byte für Byte**: `netz_motor_ticken` und `netz_motor_ausfuehren` sind die Rümpfe von `20261207070500`
plus 6 Zeilen « -- lot EF » ohne Wirkung (die vier neuen Funktionen geben zuerst ihre Eingabe / `null` / nichts zurück). Bank:
Rümpfe ohne die Zeilen = Basis; Batterie (Endfakten, fremde Objekte, Teil erledigt + Erinnerung, zwei Motor-Läufe) mit und ohne
Migration gleich, für fehlend, « aus », « AN », « true ». md5: siehe Bericht der Pose (Ausgabe `[EF] …` der Bank).

## AN (« an »)
### Endfakten (nur Motor, nur Schritte, die der Netz-Motor gestartet hat, ohne Einstellung der Leitung)
| Schritt | Fakt (existiert im Code) | Start mit bekanntem Objekt | Zuordnung (aus dem Code des Senders) |
|---|---|---|---|
| `schicht_tausch#1` | `glocke:tausch_umgesetzt` (antraege/repository.js, Tausch umsetzen) | `regel:tausch_offen` (Objekt = Antrag-Id, 20261204200220) | `tausch-fertig:<Antrag>:` (Präfix, eine Glocke je MA) |
| `tank_beleg_fehlt#1` | `glocke:tankbeleg_mahnung` (Server, 20261130161000) | `glocke:tankbeleg_verloren_gemeldet` (`ks-verlust:<Anfrage>`) | `ks-beleg-mahnung:<Anfrage>:` (Präfix) — nur eine Mahnung, die **nach** der Eröffnung des Schritts entstand (`created_at >= eroeffnet_am`); eine frühere schließt « anmahnen » nicht |
| `unterkunft_problem#1` | `glocke:unterkunft_problem_status` (Übernehmen) | `glocke:unterkunft_problem` (`uk-problem:<id>:<rolle>`) | `uk-problem-status:<id>:in_bearbeitung` |
| `unterkunft_problem#4` | `glocke:unterkunft_problem_erledigt` (Erledigen) | dito | `uk-problem-antwort:<id>` |

- Anderer Start (anderes Signal) oder unlesbares Objekt: `null` = « nicht gelesen », der Fakt schließt nicht (der Knopf
  « Erledigt » bleibt). Der alte Katalog gewinnt bei gleichem Schlüssel (keiner überschneidet sich).
- **Stufen und Schutz unverändert**: die Schließung geht durch die bestehende Tür (`netz_motor_aktion_anlegen`, Stufe von
  `netz_motor_stufe`). Beispiel Bank: `tank_beleg_fehlt#1` (Signal als **geld** eingestuft) → Schließung nur **vorgeschlagen**
  (Stufe 1), die Leitung entscheidet. Paie-Schritte (z. B. `unterkunft_problem#5`) werden nicht automatisch weitergegeben.
- `unterkunft_problem#4`: beim Erledigen zieht das Modul die Start-Glocken zurück. Vorher: « signal_weg » (Halt, **ohne**
  Weitergabe). Jetzt: der Endfakt gewinnt (« fakt_da », mit Weitergabe).

### Erinnerungen ohne erledigte Teile
`netz_ende_teile_offen(vorgang, palier, tag, liste)` nach `netz_teile_empfaenger` an drei Stellen (Ticken: simulierte Erinnerung
und Zählung vor dem Klingeln; Ausführen: Erinnerung). Nur Stufen 1–2, nur Los 2 AN. Kein Teil erledigt, oder alle erledigt: die
Liste von vorher. Sonst: die Mitglieder der **offenen** Teile (gültiges Profil ohne Mitglied: die Leitung, wie Los 2). Start und Weitergabe
(neuer Vorgang, noch kein Teil erledigt) unverändert.

## NICHT verdrahtet (kein Objekt-Bezug im Code — nichts erfunden)
- `fahrgemeinschaft_ausfall#2` und `baustellenende#2` ← `fz_protokoll`: die Glocke heißt `fz-protokoll:<Protokoll-Id>`
  (fuhrpark/repository.js); sie nennt weder die Fahrgemeinschaft (`fg-ausfall:<fg>:<MA>`) noch die Baustelle. Nötig: das
  Protokoll müsste die Fahrgemeinschaft / Baustelle tragen (oder der Start das Fahrzeug) — Chantier im Fuhrpark.
- `wochenplan_bestaetigung#3` ← `unterkunft_zugewiesen`: `uk-belegt:<MA>:<Belegung>` nennt keine Woche; « alle Bedarfe der Woche
  zugewiesen » ist kein einzelner Fakt. Nötig: ein Server-Fakt « Unterkunftsbedarf der KW gedeckt ».
- `tankbeleg#2` ← `tankbeleg_geprueft`: `tankbeleg` startet am Server nie (`regel:kraftstoff_offen` wird nur im Browser berechnet;
  `T2_REGELN` = `tausch_offen`). Die Glocke `tankbeleg-pruefung:<Beleg>` (nur unter `kraftstoff:pruefung_glocke_immer`; mit
  Korrektur heißt sie `tankbeleg_korrektur`) nennt den Beleg, nicht die Anfrage.
- **Grenze der Unterkunft-Fakten** (`unterkunft_problem#1` und `#4`): die Glocken `unterkunft_problem_status` und
  `unterkunft_problem_erledigt` gehen nur an den MA, wenn er bekannt ist (`p.maId`). Ohne `p.maId` keine Glocke → der Schritt
  schließt nicht auf den Fakt; der Knopf « Erledigt » bleibt der Weg (und wird darum behalten).

## Einschalten (Lieferzustand) und Rückweg
Voraussetzung (in Prod AN): `netz:schritt_ende_1204` (sonst liest der Motor keinen Katalog) ; für die Erinnerungen
`netz:profil_teile_1206` und `netz:schritt_profil_1207` (sonst gibt es keine erledigten Teile).

```sql
-- EINSCHALTEN (nach der Pose von 20261208010500)
update public.app_config set value = value || '{"netz:ende_fakten_1208": "an"}'::jsonb where key = 'read_from';
-- RÜCKWEG (sofort, ohne Inverse) : Schlüssel weg = der Motor von vorher, Byte für Byte
update public.app_config set value = value - 'netz:ende_fakten_1208' where key = 'read_from';
```
Bereits angelegte Schließungen (`netz_motor_aktionen`, Grund `fakt_da`) bleiben nach dem Rückweg wie jede andere Geste des Motors
(vorgeschlagene kann die Leitung ablehnen). Die Inverse (unten) erst nach dem Rückweg.

## Zählung vor dem Einschalten (Prod, nur lesen, nur Zahlen) — von M3 auszuführen
Die Sitzung M3-NE hat **keinen** Prod-Zugang (Auftrag) : die Abfrage ist geschrieben und an Testdaten geprüft (PGlite : alte
Mahnung und fremder Fall werden nicht gezählt), nicht in Prod gelaufen. Sie liest nur `netz_motor_vorgaenge`, `notifications`,
`netz_schritt_teile_erledigt` und gibt Anzahlen zurück : offene Motor-Schritte je Schritt und Start, davon beim ersten Lauf
unter AN als « fakt_da » zu schließen (ausgeführt oder — Signal geld / Stufe ≤ 1 — nur vorgeschlagen), und die offenen
Schritte mit Teilen, deren Erinnerungen künftig Empfänger verlieren.

```sql
-- Comptage à blanc (lecture seule, comptes seulement) : ce que l'allumage de netz:ende_fakten_1208 changera au premier passage.
with v as (
  select x.id, x.ablauf_id, x.nr, x.signal, x.eroeffnet_am,
         case when x.signal is not null and starts_with(x.anlass, substr(x.signal, length(split_part(x.signal, ':', 1)) + 2) || ':')
              then substr(x.anlass, length(substr(x.signal, length(split_part(x.signal, ':', 1)) + 2)) + 2) else x.anlass end obj
    from public.netz_motor_vorgaenge x
   where x.stand = 'offen' and x.herkunft = 'motor'
     and (x.ablauf_id, x.nr) in (('schicht_tausch', 1), ('tank_beleg_fehlt', 1), ('unterkunft_problem', 1), ('unterkunft_problem', 4))
), n as (
  select n.typ, n.created_at, left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) o
    from public.notifications n
   where n.zurueckgezogen_am is null
     and n.typ in ('tausch_umgesetzt', 'tankbeleg_mahnung', 'unterkunft_problem_status', 'unterkunft_problem_erledigt')
)
select v.ablauf_id || '#' || v.nr as schritt, coalesce(v.signal, '-') as start,
       count(*) as offen,
       count(*) filter (where
         (v.ablauf_id = 'schicht_tausch' and v.signal = 'regel:tausch_offen' and v.obj ~ '^[A-Za-z0-9_.-]{1,80}$'
            and exists (select 1 from n where n.typ = 'tausch_umgesetzt' and starts_with(n.o, 'tausch-fertig:' || v.obj || ':')))
      or (v.ablauf_id = 'tank_beleg_fehlt' and v.signal = 'glocke:tankbeleg_verloren_gemeldet' and v.obj ~ '^ks-verlust:[A-Za-z0-9_.-]{1,80}$'
            and exists (select 1 from n where n.typ = 'tankbeleg_mahnung' and n.created_at >= v.eroeffnet_am
                          and starts_with(n.o, 'ks-beleg-mahnung:' || substr(v.obj, 12) || ':')))
      or (v.ablauf_id = 'unterkunft_problem' and v.nr = 1 and v.signal = 'glocke:unterkunft_problem' and v.obj ~ '^uk-problem:[A-Za-z0-9_.-]{1,80}:[a-z_]{1,40}$'
            and exists (select 1 from n where n.typ = 'unterkunft_problem_status'
                          and n.o = regexp_replace(v.obj, '^uk-problem:([A-Za-z0-9_.-]{1,80}):[a-z_]{1,40}$', 'uk-problem-status:\1:in_bearbeitung')))
      or (v.ablauf_id = 'unterkunft_problem' and v.nr = 4 and v.signal = 'glocke:unterkunft_problem' and v.obj ~ '^uk-problem:[A-Za-z0-9_.-]{1,80}:[a-z_]{1,40}$'
            and exists (select 1 from n where n.typ = 'unterkunft_problem_erledigt'
                          and n.o = regexp_replace(v.obj, '^uk-problem:([A-Za-z0-9_.-]{1,80}):[a-z_]{1,40}$', 'uk-problem-antwort:\1')))
       ) as fermeture_calculee
  from v group by 1, 2
union all
select 'relances (étapes ouvertes à parties, ≥ 1 partie faite)', '-', count(distinct e.vorgang_id), null
  from public.netz_schritt_teile_erledigt e join public.netz_motor_vorgaenge x on x.id = e.vorgang_id
 where x.stand = 'offen'
order by 1, 2;
```

## Lohn
Unter AN ändert sich **kein Lohnbetrag** : keine Tabelle von Lohn, Urlaub, Abwesenheit, Zeitbefund oder Stundenzettel wird
gelesen oder geschrieben ; der Motor schreibt keine Fachdaten (er schließt Schritte, gibt weiter, klingelt). Die Weitergabe zu
Lohn-Schritten (`unterkunft_problem#5`, `tank_beleg_fehlt#3/#4`) bleibt durch die Paie-Wache gehalten (Stufe ≤ 1 / 0), wie vorher.

## Entschieden (statt « erst nach Entscheidung »)
- **B02** bleibt **unverändert** : sein « beenden » wird nur vorgeschlagen, wenn für dasselbe Objekt ein Ablauf **läuft**
  (`laufend` der Edge-Funktion = Dossiers aus `state:ketten`). Ein vom Motor gestartetes `schicht_tausch` steht dort nicht
  (A5 fügt nur **fertige** hinzu), und das Objekt `tausch-fertig:<id>:<MA>` gleicht nicht `tausch_offen:<id>`. B02 beendet ein
  Motor-Ablauf also nicht ; unter AN schließt der Endfakt `#1` und gibt an `#2` weiter. Keine Änderung an der Datei der
  Entscheidungen nötig — einschaltbar.
- **S01** (Wochenplan ab « Plan gesendet ») gehört **nicht** zu diesem Schlüssel : es fehlt ein Netz-Fakt (unten, Bau
  beschrieben). Nichts davon wird hier ausgeschaltet geliefert.

## Vorschläge (nicht gebaut)
1. **schicht_tausch, Hinweis für die Inhaberin** (vorhandenes Verhalten, nicht dieser Schlüssel) : `regel:tausch_offen` verschwindet schon bei « genehmigt » → `#1` wird vorher mit « signal_weg » gestoppt (ohne
   Weitergabe), wenn die Leitung das annimmt; der Endfakt greift, wenn sie ablehnt. Eigener Punkt für die Inhaberin.
2. **S01** (`kalender:woechentlich` → `wochenplan_bestaetigung`, startet am Montag der **laufenden** KW): ein Server-Fakt
   « Plan gesendet » existiert als **Daten** (`state:wa`: Sendezeit je Woche und MA, gelesen von `bestaetigung_offen*`,
   20261106150200), aber **nicht** als Netz-Fakt. Bau: in `tagesbericht_netz_ereignisse_plan` (D2-Gruppe « plan ») ein Fakt
   `plan:wochenplan_gesendet` mit Objekt = ISO-KW der geplanten Woche (aus den Schlüsseln von `state:wa`), unter neuem Schlüssel;
   dann S01 auf `ereignis:plan:wochenplan_gesendet` umhängen (S01 steht in der Datei der Entscheidungen → Entscheidung nötig).
3. `netz_schritt_ende_lesen` (Ansicht der Leitung) zeigt die neuen Endfakten noch nicht.

## Inverse
Verweigert 55000, solange der Schlüssel « an » ist. Gibt die beiden Rümpfe von `20261207070500` Byte für Byte zurück und
entfernt die vier Funktionen `netz_ende_*`. Keine Tabelle, keine Daten. Vor den Inversen von `20261207210500` und
`20261207070500` spielen.
