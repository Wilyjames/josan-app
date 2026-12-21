# Schalter `read_from["fuhrpark:fuehrerschein_tl_el"]` — Teamleiter und Einsatzleiter sehen Klasse und Gültigkeit, keine Führerscheinnummer und keine Fahrzeugkosten

M2.chef-serveur-2, 12.11.2026. Entscheidung des Inhabers (über M2, 16:00Z): „nur Klasse und Gültigkeit“.
Migration `20261113432600_m2_fuhrpark_fuehrerschein_tl_el_v4.sql` (v4, M2.s-wagons37a 13.11.2026, Nummer von A.mig, bus …amfv ; 20261112431500 ist zurückgezogen). NICHT GESETZT: M2 macht Staging und Sonde. Ersetzt die v3 `20261112431500` (nie gesetzt, bleibt unverändert auf `m2/fuehrerschein-tl-el-1112`) und die Stufe 1 (`m2/fuehrerschein-maske-1112`, nie gesetzt).

**v4 (Entscheidung M2 03:50Z):** Die v3 vergab die neuen Rechte über eine Funktion „außer teamleiter und einsatzleiter“, die bei jedem Umlegen neu lief: ein Recht hing damit fest am Rollennamen (Rechte-Regel ③, Bank `rechte/rollen-inventar-wache` rot). Die v4 setzt die 13 Zeilen EINMAL als Daten; danach entscheidet allein der Rechte-Editor. `fuhrpark_fs_rechte_ergaenzen()` gibt es nicht mehr, und `fuhrpark_fs_anwenden()` ändert keine Rechte.
Bank: `src/__tests__/m2-fuehrerschein-tl-el-1112/fuehrerschein-tl-el-pglite.test.js`. v4: mit Migration alle Tests grün (siehe RENDU), dazu ⑧ und ⑧ bis (13 Zeilen, keine Rechteänderung durch das Umlegen, keine Regel nach Rollennamen). AUS entspricht dem heutigen Verhalten, das ist bewiesen.

## Vorher (gemessen)

- `state:fuhrpark` (`fuehrerscheine{maId:{nummer, klasse, gueltigBis, …}}`, `kfzKosten`, …): Teamleiter (über `schreiben.abschluss`) und Einsatzleiter (über `fuhrpark.daten_lesen`) lesen die GANZE Zeile, mit allen Nummern und Kosten.
- unterkunft, statistiker, projektmanager, material und lnb lesen die Dispo-Projektion. Darin steht `fuehrerscheine` vollständig, mit Nummer.
- Die Tabelle `fuehrerscheine` und die Tabelle `fahrzeug_kosten` sind mit `fuhrpark.select` lesbar, das Teamleiter und Einsatzleiter haben.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard: AUS**) | Lesematrix und Dispo-Spec von `state:fuhrpark` sind genau die heutigen (in `fuhrpark_fs_vorher` gesichert). Die Policies verhalten sich wie heute (`fuhrpark_fs_voll()` und `fuhrpark_fs_kosten()` = `authorize('fuhrpark.select')`). |
| `"an"` (nach `fuhrpark_fs_anwenden()`) | Siehe unten. |

Mit `"an"`:
- **Teamleiter, Einsatzleiter**:
  - Sie lesen die Zeile nicht mehr ganz, sondern ihre Dispo-Projektion. Darin ist die Führerscheinnummer eines Dritten `"•••"` (vorhanden, damit „hat einen Führerschein“ im Client wahr bleibt, siehe `fuhrpark/logic.js:840`). Klasse, Gültigkeit und Prüfdatum bleiben.
  - `kfzKosten` fehlt. Versicherungen bleiben sichtbar, aber ohne `beitrag` und `beitragBisJanuar` (die Prämie ist ein Kostenwert, M2 16:20Z). Ereignisse bleiben sichtbar, aber ohne `kosten` (M2 16:31Z). Die Liste der Kostenfelder steht in `fuhrpark_fs_kostenfelder()`. Alles andere bleibt: Fahrzeuge, Zuordnungen, Anfragen.
  - Tabellen: kein fremder Führerschein, keine `fahrzeug_kosten`. Klasse und Gültigkeit liefert `fuehrerscheine_planung()`.
  - Schreiben: Sie schreiben über ihren Teil (`app_state_eigen_schreiben`, wie die Verwaltung in B2). Das Speichern bleibt möglich (Bank ⑤). Eine Nummer ändern oder hinzufügen, Kosten schreiben oder ein Kostenfeld (Prämie, Ereigniskosten) ändern oder neu setzen wird mit 42501 abgelehnt. Ein Ereignis ohne Kosten anlegen geht weiter. Die echten Nummern und Kosten bleiben gespeichert.
- **Die fünf Dispo-Profile**: Die Nummer ist `"•••"`. Jeder andere Teil ist genau so vorhanden oder nicht vorhanden wie heute. Prämie und Ereigniskosten sieht nur, wer `fuhrpark.kosten_lesen` hat (statistiker).
- **Alle anderen** (master, chefin, fahrgemeinschaft, lohn, kraftstoff, fuhrpark, verwaltung, qm, über das neue Recht `fuhrpark.voll_lesen`): unverändert.
- **Mitarbeiter**: liest den eigenen Führerschein im Klartext und nie einen fremden.

Neue Rechte (`role_permissions`, nur Hinzufügen, EINMAL mit der Migration gesetzt; das Umlegen ändert keine Rechte, danach gilt der Rechte-Editor):
- `fuhrpark.voll_lesen`: die Rollen, die heute (Produktionsrechte) `fuhrpark.daten_lesen` oder `schreiben.abschluss` haben, ohne teamleiter und einsatzleiter — als feste Liste in der Tabelle unten, nicht als Regel im Code.
- `fuhrpark.kosten_lesen`: die Rollen mit einer Kostenansicht (rentab, statkosten, statzuord, defizit, finanzen, cockpit, gfcockpit), ohne teamleiter und einsatzleiter — ebenfalls als feste Liste.
- Wichtig: Gibt die Geschäftsführung später einer Rolle eines dieser Rechte im Rechte-Editor, gilt das sofort; es gibt keine Ausnahme nach Rollennamen mehr.

Kein Recht wird entzogen.

Die Migration selbst fügt diese Zeilen schon ein, auch wenn der Schalter auf AUS steht (von M2 angenommen). Nach den Produktionsrechten sind es 13 Zeilen (Rolle → Recht):

| Rolle | Recht |
|---|---|
| administrator | `fuhrpark.voll_lesen` |
| fahrgemeinschaft | `fuhrpark.voll_lesen` |
| fuhrpark | `fuhrpark.voll_lesen` |
| geschaeftsfuehrung | `fuhrpark.voll_lesen` |
| kraftstoff | `fuhrpark.voll_lesen` |
| lohn | `fuhrpark.voll_lesen` |
| qualitaetsmanagement | `fuhrpark.voll_lesen` |
| verwaltung | `fuhrpark.voll_lesen` |
| administrator | `fuhrpark.kosten_lesen` |
| geschaeftsfuehrung | `fuhrpark.kosten_lesen` |
| projektmanager | `fuhrpark.kosten_lesen` |
| qualitaetsmanagement | `fuhrpark.kosten_lesen` |
| statistiker | `fuhrpark.kosten_lesen` |

Unter AUS wirken diese Zeilen nicht: Die Policies und die Lesematrix fragen sie nur unter AN ab.

Funktionen:
- `fuhrpark_fs_anwenden()`, die Garde und die Sicht: nur service_role bzw. intern (`fuhrpark_fs_rechte_ergaenzen()` der v3 gibt es in der v4 nicht).
- `fuhrpark_fs_voll()`, `fuhrpark_fs_kosten()`, `fuehrerscheine_planung()`: für authenticated, nicht für anon (Bank ⑦).

## Beweis vor dem Umlegen (Staging, dann Prod; nur lesend)

```sql
select permission from public.app_state_lesematrix where grundschluessel = 'state:fuhrpark';    -- AUS : fuhrpark.daten_lesen|schreiben.abschluss
select spec -> 'dispo' ->> 'projektor' from public.app_state_eigen_spec where grundschluessel = 'state:fuhrpark';   -- AUS : null
select rolle, permission from public.role_permissions where permission in ('fuhrpark.voll_lesen','fuhrpark.kosten_lesen') order by 2, 1;
```
In der letzten Liste darf weder teamleiter noch einsatzleiter stehen.

## Umlegen

```sql
insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
update public.app_config set value = value || '{"fuhrpark:fuehrerschein_tl_el": "an"}'::jsonb where key = 'read_from';
select public.fuhrpark_fs_anwenden();   -- → 'an'
```
Danach: Die Lesematrix steht auf `fuhrpark.voll_lesen` und der Projektor auf `fuhrpark_dispo`.
Sonde mit einem Teamleiter-Konto: `state:fuhrpark` kommt über `app_state_eigen_lesen`, die Nummern sind `•••` und `kfzKosten` fehlt.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'fuhrpark:fuehrerschein_tl_el' where key = 'read_from';
select public.fuhrpark_fs_anwenden();   -- → 'aus'
```
Lesematrix und Dispo-Spec sind danach wieder genau die vorherigen (Bank ⑥). Die neuen Rechte bleiben stehen und wirken unter AUS nicht.

WICHTIG: Der Schalter allein wirkt nur auf die Tabellen-Policies. Erst `fuhrpark_fs_anwenden()` gleicht Lesematrix und Spec an. Beide Zeilen gehören zusammen.


## Zwei Fallen (nach der Pose prüfen)

1. **Die Greffen melden nur eine NOTICE.** Passt die Form von `app_state_ma_projektion` oder `app_state_eigen_schreiben` nicht, bricht die Migration NICHT ab; sie meldet „permis ②/③/④ …“ und greift nicht. Deshalb nach der Pose, nur lesend, und VOR dem Umlegen:
```sql
select prosrc like '%fuhrpark_dispo%' from pg_proc where proname = 'app_state_ma_projektion';            -- muss true sein
select prosrc like '%app_state_fuhrpark_garde%' from pg_proc where proname = 'app_state_eigen_schreiben'; -- muss true sein
select count(*) from public.fuhrpark_fs_vorher;                                                          -- muss 1 sein
```
   Ist eine Antwort falsch: NICHT umlegen (ohne Garde könnte die Dispo-Schreibweise Nummern und Kosten überschreiben).
2. **Zurück stellt den Stand DER POSE her.** `fuhrpark_fs_vorher` hält Lesematrix und Dispo-Spec von `state:fuhrpark` so, wie sie bei der Pose waren. Wird eines von beiden danach geändert (andere Migration, Rechte-Editor), überschreibt `fuhrpark_fs_anwenden()` unter AUS diese Änderung. Vor jedem Zurück also prüfen, ob sich Lesematrix oder Spec seit der Pose geändert haben.

## Genaue Reihenfolge (von M2 angenommen)

Umlegen, zwei Gesten, in dieser Reihenfolge und direkt nacheinander:
1. `app_config.read_from["fuhrpark:fuehrerschein_tl_el"] = "an"` setzen (die zwei Zeilen `insert … on conflict do nothing` und `update …` oben).
2. `select public.fuhrpark_fs_anwenden();` muss `'an'` liefern.

Zurück, zwei Gesten, in dieser Reihenfolge:
1. Den Schlüssel `fuhrpark:fuehrerschein_tl_el` aus `read_from` entfernen (`update … set value = value - …`).
2. `select public.fuhrpark_fs_anwenden();` muss `'aus'` liefern.

Zwischen Geste 1 und Geste 2 gilt der Schalter schon für die Tabellen-Policies, aber Lesematrix und Spec stehen noch auf der alten Stellung. Geste 2 darf also nicht vergessen werden. Ein erneuter Aufruf von `fuhrpark_fs_anwenden()` ändert nichts mehr.

## Offene Punkte (M2 / Inhaber)
- Der eigene Führerschein eines Dispo-Kontos bleibt im Klartext, wenn das Konto einen Mitarbeiter trägt (`app_state_eigene_ids`).
