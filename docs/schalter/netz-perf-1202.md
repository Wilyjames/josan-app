# `netz:perf_1202` — Schalter `netz:perf_1202` — der Netz-Motor in Scheiben (und das Netz ohne Langsamkeit)

02.12.2026, M9, Los „m9/netz-perf“ (Wunsch der Eigentümerin: « tout le concept doit être allumé et fonctionner de façon
automatique, et ça ne doit pas ralentir l'app »). Migrationen `20261202000300_netz_perf_indizes.sql`,
`20261202000310_netz_perf_lesen.sql`, `20261202000400_netz_perf_lauf.sql`, Inversen in `supabase/rollback/`.
**Schlüssel Standard AUS** (fehlt in `read_from`). Banc : `src/lib/zwilling/__tests__/netz-perf-1202-pglite.test.js`,
Volumen : `src/lib/zwilling/__tests__/_netz-volumen.js` (500 verfolgte Dossiers, 13 Abläufe, 3 Monate, Echtbetrieb).

## Was ohne Schlüssel gilt (000300, 000310, die ausgabegleichen Teile von 000400)
Kein Schlüssel, weil die **Ausgabe Byte für Byte gleich** bleibt — nur der Rechenweg ändert sich (der Banc spielt den alten
und den neuen Körper auf derselben Welt und vergleicht die ganzen Antworten) :
- **Indizes** (nur Tabellen, die der Motor schreibt : `netz_motor_aktionen`, `netz_motor_vorgaenge`) : der Relais-Test je
  Dossier im Lauf, die Zeitfenster des Verlaufs, die zwei Listen der Leitung.
- **`netz_zwilling_verlauf` / `_roh`** (Steuerung, Zwilling — **der Aufruf mit 1,1 s**) : `netz_motor_schutz` einmal je
  verschiedenem Tripel statt je Zeile (×2) ; der Träger je Funktion und Tag einmal ; `roh` nur noch **einmal** gelesen —
  die pseudonymisierte Antwort entsteht durch `netz_perf_salzen` aus demselben Dokument (dieselben Felder, derselbe Jeton),
  `stand` ist das md5 desselben Dokuments.
- **`netz_leitstand`** : Zeilen und Messungen per `array_append` statt jsonb-Verkettung (quadratisch) ; Träger je Funktion
  einmal.
- **`netz_motor_fakt_da`** : liest die Glocken aus der Lage des Laufs (`glocken`), wenn der Lauf sie mitgibt.
- **Lauf (`netz_motor_ticken`)** : ⓑ ruft `netz_motor_vorgang_oeffnen` nicht mehr für einen schon offen verfolgten Schritt
  (die Funktion gab null zurück, ohne zu schreiben) ; ⓒ Dossier per Karte statt Durchlauf ; Glocken einmal je Typ.

## Was der Schlüssel tut
- Garde (Server) : `coalesce((select value->>'netz:perf_1202' from public.app_config where key='read_from'),'') = 'an'`.
- **AUS** : der Lauf von gestern — ein Block, Uhr-Sperre `for update` (wartet), keine Zeile in `netz_perf_lauf`.
- **AN** :
  1. Uhr-Sperre `for update skip locked` : ein zweiter gleichzeitiger Aufruf antwortet `{lauf:'laeuft'}`, statt zu warten.
  2. **Budget 2 s je Scheibe** : beim nächsten Element über dem Budget hält die Scheibe an, merkt sich Phase, Position, die
     beim Phasenbeginn **eingefrorene Liste**, die Zähler und **Uhrzeit und Tag des Laufs** (`netz_perf_lauf`) und antwortet
     `{lauf:'teil'}` ; die nächste Scheibe macht beim selben Element weiter. Jede Scheibe ist eine eigene Transaktion : keine
     Zeilensperre hält länger als eine Scheibe.
  3. Eine wartende Aktion, die eine Entscheidung der Leitung gerade sperrt, wird nicht abgewartet (`skip locked`) : sie
     bleibt `wartet` für den nächsten Lauf.
- **Warum das Ergebnis gleich bleibt** : ein Lauf in N Scheiben IST der Lauf von gestern, zerschnitten — gleiche Listen
  (der Cursor von gestern, beim Phasenbeginn festgehalten), gleiche Reihenfolge, gleiche Deckel (`max_aktionen_pro_lauf`,
  `max_glocken_pro_lauf`, GF-Einheit, `max_glocken_pro_empfaenger_tag`, R3a-Glättung C, §7 Schutz), gleiche Zeitstempel
  (`netz_perf_jetzt()` / `netz_perf_heute()` geben in der Transaktion der Scheibe die Zeit des Laufbeginns). Banc ④ : vier
  Tage, zwei Kopien derselben Welt, Budget 1 ms → Gesten, Schritte, Glocken identisch.
- **Was abweichen kann (gesagt, nicht versteckt)** : eine gleichzeitige Schreibung zwischen zwei Scheiben sieht die nächste
  Scheibe (wie gestern eine gleichzeitige Schreibung während des Laufs, READ COMMITTED) ; ein Lauf, der länger als eine
  Stunde liegen bleibt oder über Mitternacht (Berlin) ginge, wird nicht fortgesetzt — der nächste beginnt neu (alles ist
  über Schlüssel idempotent).

## Sperren
Der Lauf liest `app_state` nur (AccessShare), schreibt keine Tabelle, die eine Benutzeranfrage massenhaft schreibt, legt
keinen Trigger an. Schreibsperren : `netz_motor_uhr`, `netz_motor_aktionen`, `netz_motor_vorgaenge`, `notifications` (nur
durch `notification_upsert`, die bestehende Tür), mit AN `netz_perf_lauf`. Banc ⑥.

## Einschalten (M3, nach GO)
```sql
update public.app_config set value = value || '{"netz:perf_1202": "an"}'::jsonb where key = 'read_from';
select cron.schedule('netz-perf-weiter', '* * * * *', $$select public.netz_perf_weiter()$$);
```
Der 15-Minuten-Job `netz-motor` bleibt. `netz_perf_weiter()` setzt nur einen begonnenen Lauf fort (sonst `{lauf:'nichts'}`,
ohne etwas anderes zu lesen) ; mit dem Schlüssel AUS tut es nichts.

## Ausschalten
`netz:perf_1202` entfernen (oder ≠ "an"), Job `netz-perf-weiter` entfernen. Ein halb fertiger Lauf wird verworfen (der
nächste Lauf von gestern beginnt von vorn).

## Objekte
Neu : Tabelle `netz_perf_lauf` (eine Zeile, RLS, nur service_role), `netz_perf_jetzt()`, `netz_perf_heute()`,
`netz_perf_weiter()`, `netz_perf_salzen(jsonb, text)` (service_role). Neu definiert (gleiche Signaturen und Rechte) :
`netz_motor_ticken`, `netz_motor_aktion_anlegen`, `netz_motor_vorgang_oeffnen`, `netz_motor_ausfuehren`,
`netz_zwilling_verlauf`, `netz_zwilling_verlauf_roh`, `netz_motor_fakt_da`, `netz_leitstand`. Weiterhin **28** Funktionen
`netz_motor_%`. Inversen geben die Körper von gestern Byte für Byte zurück (Tabelle und `netz_perf_*` bleiben, träge).

## Gemessen
Siehe Bericht des Loses und die Zeilen `[perf]` des Bancs.
