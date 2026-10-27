# W4 – Lese-Umstellung: jedes Modul liest aus seinen Tabellen

Stand 27.10.2026, Branch `fix/w4-lesen` (Basis `origin/release/3`).
Auftrag des Inhabers: „Faire lire chaque module directement dans les tables.“
Der KV (`app_state`) bleibt der Schreibweg und der Rückweg, bis der Inhaber das Abschalten entscheidet.

## 1. Was gebaut ist

| Teil | Datei | Aufgabe |
|---|---|---|
| Register | `src/data/kvLeseQuellen.js` | je Spiegel-Domäne: Schlüssel/Präfix, Zerlegung (`kv4_teile`-Spezifikation), Tabelle, Sperrgrund |
| Lesetür (DB) | `supabase/migrations/20261027060000_w4_kv_lesen_tabellen.sql` | `kv_tabellen_lesen(keys[])`: eine RPC je Liste; dazu `kv_lese_quellen`, `kv_lese_form` (+ Trigger `trg_96_kv_lese_form`), `kv_lese_paritaet`, `kv_lese_abweichungen` |
| Lesepfad (Client) | `src/data/kvTabellenLesen.js`, `src/supabase.js` (`get`, `getViele`) | Schlüssel einer offenen Domäne in `dual`/`tables` gehen über die Tür, alle anderen über `app_state` wie bisher |
| Messung | `scripts/w4/lese-messung.mjs` | vor dem Einspielen: lässt sich der KV-Wert aus seinen Entitäten zusammensetzen? (nur lesend, nur Zahlen) |
| Schalter | `scripts/w4/lese-schalter.mjs` | `status` (lesend) · `form` · `quittieren` · `schalten --modus dual\|tables\|kv` (nur Deploy-Agent, `--ref` + `--ja`) |
| Bänke | `src/__tests__/w4/` | PGlite: jede Domäne × 16 Rollen (44 × 16, 1312 Fälle), Lesen aus Tabelle == KV, verweigert == verweigert; Gardes; Skript-SQL. Unit: Client-Weg |

**Schalter:** `app_config.read_from["kvs:<domäne>"]` = `kv` (Standard) | `dual` | `tables`.
Das Präfix `kvs:` ist Absicht: `read_from.chat`, `read_from.ln`, `read_from.kraftstoff` bezeichnen schon die
alten v2-Zweige (`nachrichten`, `leistungsnachweise`, `fahrzeuge`), die nur `write_to=tables` füllt.
Die Spiegel-Domänen heißen anders und dürfen diese Zweige nicht mitschalten.

### Rechte (RLS-Gleichwertigkeit)

`kv_tabellen_lesen` ist SECURITY DEFINER und fragt **je Schlüssel** `app_state_lesbar(key)` — exakt die
Entscheidung der KV-Lesematrix. Was der KV verweigert, liefert die Tür nicht (null Zeilen, wie `app_state`);
was der KV liefert, liefert die Tür vollständig. Damit ist die Umstellung **kein Datenleck und keine stille
Leere**, unabhängig von der eigenen RLS der Spiegeltabelle. Schränkt der Agent „RLS-Lesen“ die
Lesematrix ein (`app_state_lesbar`/`app_state_lesematrix`), folgt die Tür automatisch.
**Verweigert ≠ abwesend:** ein abwesender (lesbarer) Schlüssel kommt als `da = false` zurück (keine zweite
Anfrage); ein **verweigerter** Schlüssel fehlt in der Antwort, und der Client nimmt seinen gewöhnlichen Weg —
dort hängt `lib/kvEigen.js` von „RLS-Lesen“ (`app_state_eigen_lesen`: Projektion + Version für den MA).
Die Tür überdeckt diese Projektion also nie.
Bank: `w4-lese-tabellen-pglite` — alle 16 Server-Rollen als echte Konten in `profiles`
(15 Dispo-Profile über `drole` → `rolle_aus_drole` → `aktuelle_rollen`: master, chefin, teamleiter,
einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark,
verwaltung, material, lnb, qm; dazu der Mitarbeiter). 44 Domänen × 16 Rollen über 82 Werte = 1312 Fälle:
Tabelle == KV (Wert, Version), oder 0 Zeilen auf beiden Wegen; keine Rolle weicht ab. Die Part des MA kommt
bei verweigerten Schlüsseln über `kvEigen` (dieselbe RPC wie ohne Tür). `state:personalakte` und
`state:lohnkosten` für den Mitarbeiter: 0 Zeilen auf beiden Wegen.

Eigene RLS der Spiegeltabellen (Staging, Katalog gelesen) — betrifft den **direkten** REST-Zugriff, nicht die Tür:

* gleich der KV-Matrix (`app_state_lesbar(quelle)` bzw. des Schlüssels): alle `*_kv_*`-Tabellen, `dispo_profile`,
  `dossiers`, `plan_praesenz`, `unterkunft_*`, `material_inventar`;
* strenger (`authorize(…)`): `akten`, `ausgangsdokumente`, `dokumentregister*`, `dokumentationen`, `bareme`,
  `einsatz_kontrollen`, `ist_zeiten`, `kraftstoff_wochen`, `lohn_*`, `medizinisch_zugriffe`, `psa_quittungen`,
  `wochenplan_versand`, `zeitbefunde`, `ma_verfuegbarkeit`, `notification_quittungen`;
* `geo_cache`: RLS ohne Policy (für Rollen gesperrt — die Tür liest trotzdem korrekt);
* **lockerer: `fahrzeuge_select: true`** — jeder angemeldete Account liest alle Fahrzeugzeilen inkl. `daten`
  per REST. Unabhängig von dieser Umstellung; an „RLS-Lesen“ gemeldet.

### Warum eine „Form“-Zeile

Gemessen auf Staging (27.10., `lese-messung.mjs`, nur lesend): Objekt-Domänen setzen sich aus ihren
Entitäten exakt zusammen; **jede Listen-Domäne nicht** — der Spiegel speichert die Position nicht, und kein
Feld trägt die KV-Reihenfolge verlässlich. Einzelne Werte tragen zudem Felder außerhalb der Spezifikation
(`dokumentationen`, `notation`, `notifstatus`, `verf`: leere Teile, Zusatzfelder).
Das gemeinsame Spiegel-Register erlaubt nur **eine** Funktion je Schlüssel; die Spiegel der anderen
Agenten bleiben daher unberührt. Stattdessen hält ein eigener Trigger (`trg_96_kv_lese_form`, WHEN nur aus
Konstanten, gleicher Schalter `kv_spiegel.<d>`) je Schlüssel eine kleine Form: Reihenfolge der IDs (`o`),
Restfelder (`r`), notfalls den ganzen Wert (`w`). Mit Form: **jeder gemessene Schlüssel exakt**.

## 2. Inventar je Domäne

Legende — Spiegel: Schalter `kv_spiegel.<d>` auf Staging (Prod laut Koordinator: alle 51 an, Parität 0;
eigene Prod-Messung war in dieser Sitzung nicht freigegeben). Struktur: Staging-Messung
`ohne Form exakt / mit Form exakt / Schlüssel`. Lesepfad: Tür + Register vorhanden. RLS: siehe oben, Tür = KV.

### Gruppe A – Stammdaten, Listen, Caches (zuerst)

| Domäne | KV-Schlüssel | Tabelle(n) | Spiegel Stg | Struktur Stg | Lesepfad | Status |
|---|---|---|---|---|---|---|
| geo | `geo:*` | geo_cache | aus | 85/85/85 | ja | bereit für dual |
| geoadr | `geoadr:*` | geo_cache | aus | 2/2/2 | ja | bereit für dual |
| route | `route:*` | geo_cache | aus | 35/35/35 | ja | bereit für dual |
| bareme | state:bareme | bareme | aus | 0/1/1 (Wert ohne Historie → `w`) | ja | bereit für dual |
| dokumentregister | state:dokumentregister | dokumentregister | aus | 0/1/1 | ja | bereit für dual |
| dokumentregister_zeiger | state:dokumentregister_zeiger | dokumentregister_zeiger | aus | 0/1/1 | ja | bereit für dual |
| qualis | state:qualis | ma_kv_qualis | aus | 0/1/1 | ja | bereit für dual |
| dispoprofile | state:dispoprofiles | dispo_profile | **an** (Parität 0) | 1/1/1 | ja | bereit für dual |
| akten | state:akten | akten | aus | leer | ja | bereit für dual |
| dokumentationen | state:dokumentationen | dokumentationen | aus | Gateway-Timeout | ja | bereit für dual (Messung per `kv_lese_paritaet`) |
| dokumente | state:dokumente | ausgangsdokumente | **an** (Parität 0) | Gateway-Timeout | ja | bereit für dual (Messung per `kv_lese_paritaet`) |
| dossiers | state:dossiers | dossiers | **an** | leer | ja | bereit für dual |
| hinweise | state:hinweise | baustellen_kv_hinweise | aus | 1/1/1 | ja | bereit für dual |
| koordination | state:koordination | koordination_kv_eintraege | aus | Gateway-Timeout | ja | bereit für dual (Messung per `kv_lese_paritaet`) |
| rechnreg | state:rechnreg | rechnung_kv_eintraege | aus | 1/1/1 | ja | bereit für dual |
| rechnungzuordnung | state:rechnungzuordnung | rechnung_kv_eintraege | aus | 1/1/1 | ja | bereit für dual |

### Gruppe B – Abläufe

| Domäne | KV-Schlüssel | Tabelle(n) | Spiegel Stg | Struktur Stg | Lesepfad | Status |
|---|---|---|---|---|---|---|
| chat | `chat:konv:*` | chat_kv_nachrichten | aus | 8/19/19 | ja | bereit für dual |
| msgs | state:msgs | chat_kv_nachrichten | aus | 0/1/1 | ja | bereit für dual |
| dispomsgs | state:dispomsgs | chat_kv_nachrichten | aus | 1/1/1 | ja | bereit für dual |
| praesenz | `plan:praesenz:*` | plan_praesenz | **an** | 10/10/10 | ja | bereit für dual |
| notifstatus | state:notifstatus | notification_quittungen | aus | 0/1/1 (`r` 22 B) | ja | bereit für dual |
| wa | state:wa | wochenplan_versand | aus | 1/1/1 | ja | bereit für dual |
| psaq | state:psaq | psa_quittungen | aus | 1/1/1 | ja | bereit für dual |
| lnanfragen | state:lnanfragen | ln_kv_anfragen | aus | 0/1/1 | ja | bereit für dual |
| ln | state:ln | ln_kv_nachweise | aus | 1/1/1 | ja | bereit für dual |
| antraege | state:antraege | antraege_kv_eintraege | aus | 0/1/1 | ja | bereit für dual |
| sonstige_antraege | state:sonstige_antraege | antraege_kv_eintraege | aus | 0/1/1 | ja | bereit für dual |
| elkontrolle | state:elkontrolle | einsatz_kontrollen | aus | 1/1/1 | ja | bereit für dual |
| warueck | state:warueck | bestaetigung_kv_rueckmeldungen | aus | 1/1/1 | ja | bereit für dual |
| verf | state:verf | ma_verfuegbarkeit | aus | 0/1/1 (`r` 26 B) | ja | bereit für dual |
| zeitbefunde | state:zeitbefunde | zeitbefunde | **an** | leer | ja | blockiert (€-Projektion RLS-Lesen) |
| ist | state:ist | ist_zeiten | aus | 1/1/1 | ja | bereit für dual |
| fuelwk | state:fuelwk | kraftstoff_wochen | aus | 1/1/1 | ja | bereit für dual |
| unterkunft_entscheidungen | state:unterkunft_entscheidungen | unterkunft_entscheidungen + unterkunft_kandidaten | aus | 0/1/1 | ja | bereit für dual |

### Gruppe C – Lohn, Personal, Bestätigung, Planung (zuletzt)

| Domäne | KV-Schlüssel | Tabelle(n) | Spiegel Stg | Struktur Stg | Lesepfad | Status |
|---|---|---|---|---|---|---|
| erinner | state:erinner | bestaetigung_erinnerungen | aus | 1/1/1 | ja | bereit für dual |
| lohnkonfig | state:lohnkonfig | lohn_konfig | aus | 1/1/1 | ja | blockiert (€-Projektion RLS-Lesen) |
| lohnabschluss | state:lohnabschluss | lohn_abrechnungsstand | aus | 1/1/1 | ja | blockiert (€-Projektion RLS-Lesen) |
| lohnklaerung | state:lohnklaerung | lohn_klaerungsfaelle | aus | 0/1/1 | ja | blockiert (€-Projektion RLS-Lesen) |
| lohnkosten | state:lohnkosten | lohnkosten_kv_perioden | aus | 1/1/1 | ja | blockiert (€-Projektion RLS-Lesen) |
| personalakte | state:personalakte | personalakte_kv_dokumente + medizinisch_zugriffe | aus | 1/1/1 | ja | bereit für dual |
| planung | plan:week:* | plan_wochen/plan_bloecke | – | – | eigener Zweig (planung.js) | Prod `tables` seit R2, unverändert |
| lohn / verwaltung (Fiches, Sätze) | state:lohnsaetze, app:stammdaten | lohn_stundensaetze, mitarbeiter | – | – | eigener Zweig (lohnsaetze.js) | Prod `tables` mit KV-Abgleich, unverändert |
| notifications | state:notifv2 | notifications | – | – | eigener Zweig | Prod `tables`, unverändert |
| verlauf | state:eventlog* | event_log | – | – | eigener Zweig (verlaufTabelle.js) | Staging `dual`, unverändert |

### Blockiert (Grund)

| Domäne | Grund | Weg |
|---|---|---|
| fuelreq | „RLS-Lesen“ schränkt `state:fuelreq` ein | Tür + Register fertig (`sperre` in kvLeseQuellen.js); nach dessen Lesematrix Sperre entfernen |
| fuhrpark | „RLS-Lesen“ schränkt `state:fuhrpark` ein; `fahrzeuge_select: true` | dito; Tabellen-RLS von `fahrzeuge` angleichen |
| notation | „RLS-Lesen“ schränkt `state:notation` ein | dito |
| tankbelegzuordnung | „RLS-Schreiben“ überarbeitet die Zuordnung | nach dessen Abschluss |
| zeitbefunde, lohnkonfig, lohnabschluss, lohnklaerung, lohnkosten | „RLS-Lesen“ projiziert €-Beträge je Person (nur master/chefin/lohn sehen sie) | Sperre heben, sobald dessen Tabellenfolgen feststehen |
| kaskaden, sentinelle | Historien-Spiegel: Tabelle behält, was der KV vergisst | Inhaber-Entscheid, ob die Tabelle (mit Historie) die neue Wahrheit wird |
| bestaetigungen (conf/conf2) | Spiegel über `uebernahme_bestaetigungen()`: Spalten statt `daten`, löscht nicht | Spiegel mit `daten` nötig (DB-Agent) |
| stammdaten, lohnsaetze | eigener Zweig, Fiche/Sätze in Spalten | bleibt bei `read_from.verwaltung/lohn` |
| verwaltung (Dokument) | Teilspiegel (nur urlaubKonto); maDokumente → `trg_60_planbar` | Inhaber-Entscheid (planbar-Regel) |
| material | Teilspiegel (nur inventar) | Spiegel für audit/bewegungen/rueckgaben (DB-Agent) |
| ohne Spiegel | z. B. state:anschlaege, state:buero*, state:finanzen, state:durchfuehrung, state:datencenter … | erst Spiegel (DB-Agent), dann Registerzeile |

## 3. Schalter-Plan (nur Deploy-Agent; PGlite → Staging → Prod mit Inhaber-OK)

1. Migration `20261027060000` einspielen (Staging, dann Prod), **nach** den RLS-Lesen-Migrationen
   `20261027040000–040300` (die Tür nutzt deren finale `app_state_lesbar`). Wirkung null: alle `kvs:*` fehlen = `kv`.
2. **Staging ≠ Prod bei den Spiegelschaltern:** auf Staging sind nur 8 Spiegel an (dokumente, praesenz,
   dispoprofile, dossiers, kaskaden, sentinelle, zeitbefunde, bestaetigungen). Je Domäne zuerst
   `kv-spiegel.mjs schalter <d> an` + `anwenden <d>` + `paritaet <d>` = 0.
3. Je Domäne (Reihenfolge Gruppe A → B → C):
   `lese-schalter.mjs form --dom <d> --ref <ref> --ja` → Lese-Parität `gleich = schluessel`, `abweichend = form_fehlt = 0`;
   `quittieren` (setzt `quittiert_am`, nur bei Spiegel-Parität 0);
   `schalten --modus dual` → Smoke-Rundgang aller Rollen → `status --dom <d>` 0 Abweichungen;
   `schalten --modus tables` (verweigert ohne vorheriges dual oder bei Abweichungen seit dual).
4. Rückweg jederzeit: `schalten --dom <d> --modus kv --ref <ref> --ja` (Browser folgen binnen 5 min).

## 4. Grenzen, ehrlich

* **Spiegel heilen keine Drift.** Ein Spiegel schreibt nur, was sich im KV *ändert*; eine verfälschte Zeile
  bleibt falsch, bis ihre Entität sich ändert (Bank: „dual … une ligne de table faussée“). `dual` zeigt das
  (`art = spiegel`), `kv-spiegel.mjs anwenden` heilt es. Deshalb `tables` nur nach dual-Messung.
* **Anfragezahl:** `get` = 1 Anfrage wie bisher; `getViele` mit gemischten Schlüsseln (Spiegel + andere) = 2.
  In `dual` rechnet der Server doppelt (KV + Zusammensetzung), die Anfragezahl bleibt.
* **Echtzeit:** unverändert. Geschrieben wird weiter in den KV; `app_state_rt` meldet den Schlüssel, die
  Relektüre geht wieder durch die Tür. `echtzeitKarte.js` muss nicht mit (Schlüssel bleiben dieselben).
* Der Gewinn „KV-Blob nicht mehr lesen“ entsteht erst in `tables`; die Form-Zeile ist klein
  (Staging: Reihenfolge ≤ 8 KB je Domäne, Rest ≤ 43 B).

## 5. Kosten (`20261027110500`, 27.10.2026)

Befund Staging (Rundgang H): 6× 57014; `kv_tabellen_lesen` Ø 603 ms (σ 1035, max 7,96 s, 11 182 Aufrufe à 1 Schlüssel),
`UPDATE app_state` Ø 285 ms (max 7,7 s). Gemessen (lesend, echte Rollen): die Tür allein — 187 Schlüssel einzeln,
einsatzleiter Σ 988 ms / Ø 5 ms / max 18 ms, MA Σ 713 ms. Ursache: der Form-Auslöser `trg_96` rechnete bei **jedem**
Schreiben die ganze Form, sobald der **Spiegel** an war — auch wenn die Domäne noch aus dem KV liest.
`state:dokumente` (8,7 MB, 982 Dokumente): `kvl_entitaeten` 1,8 s + `kvl_form` 6,4 s ≈ 8,2 s je Schreiben.

Behoben, ohne Rechte- oder Ergebnisänderung:
1. Die Form wird nur gehalten, wenn `read_from["kvs:<d>"]` = dual|tables **und** der Wert ≤ 1 MB (`kvl_max_bytes()`).
   `lese-schalter schalten --modus dual` legt die Formen in derselben Anweisung an.
2. Die Tür liest `read_from` einmal je Aufruf, detoastet den Wert nicht, wenn der Tabellenweg ihn nicht braucht,
   und liefert Werte > 1 MB aus dem KV (`abweichung = 'gross'`; in dual als Art `form` notiert).
3. `dokumente` im Register gesperrt (Größe).

PGlite vorher/nachher (`node scripts/w4/lese-perf-bank.mjs`, ein Kern — Verhältnisse zählen):
Schreiben `state:dokumente` (7,2 MB, Domäne liest KV) 1139 → 457 ms (Rest = Spiegel `kvs_dokumente`, vor W4 schon da);
Schreiben `state:msgs` (65 KB) 33,7 → 9,4 ms; Tür `state:qualis` 6,1 → 3,9 ms; 40 geo-Schlüssel in einem Aufruf 74 → 71 ms.
Bank: `w4-lese-perf-pglite` (Gegenprobe ohne die Migration: ① und ③ rot).
