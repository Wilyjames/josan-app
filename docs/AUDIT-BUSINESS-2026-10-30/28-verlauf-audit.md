# 28 · Verlauf und Audit-Trail

- **Bereich:** `VerlaufView` und `src/modules/verlauf/` (mit `lohnMaske.js`), `src/lib/verlauf.js`, `src/lib/verlaufTabelle.js`, Tabelle `public.event_log` (Trigger-Zeilen `typ/tabelle/ref_id/akteur/payload{alt,neu}` und Verlauf-Zeilen `quelle_key='verlauf'`), `state:eventlog*` / `state:eventlog_stand`, Leseschalter `app_config.read_from.verlauf`.
- **Betroffene Rollen:** master (Administrator), chefin (GF), teamleiter (Menü Verlauf, `DISPO_ALLOW`); indirekt alle Dispo-Rollen (Menü-Sortierung, Bilanz, Richtigstellungs-Marke, LN-Verlauf) und MA (Rohdaten im KV lesbar).
- **Basis:** `ad11ace5f` (`ext/train-r363`, Prod-Commit).
- **Methode:** Code gelesen (`git show ad11ace5f:…`), Masken-Funktion lokal je Rolle aufgerufen (Node, gegen `/home/user/wt/audit-basis`), Staging **nur lesend** vermessen (Management-API, `begin transaction read only … rollback`, nur Zähler und Bytes, keine Inhalte). Kein Browser-Lauf.
- **Nur lesend.** Nichts geschrieben, weder Prod noch Staging.

## Urteil

**Mit Einschränkungen.** Die Leitung sieht im Verlauf-Schirm wer/wann/was mit vorher → nachher, Filter, Suche, CSV und Richtigstellung. Aber der Name des Täters ist in Prod (`dual`, Lesen aus dem KV) eine Angabe des Clients. Die Datenbank-Trigger-Spur (`event_log` mit `{alt,neu}`) hat keinen Schirm. Die Euro-Maske ist nur kosmetisch: Sie öffnet bei leerer Rolle, deckt nur das Fixgehalt ab und greift erst im Browser. Der geplante Wechsel auf `tables` ist ohne Grenze je Aufruf teurer, und das Ergebnis wäre unvollständig.

## Befunde

| Nr | Schwere | Datei:Zeile | Beleg (1 Satz) | Vorschlag | Aufwand |
|---|---|---|---|---|---|
| 1 | hoch | `src/lib/verlauf.js:957`, `src/legacy/App.jsx:4213`, `src/lib/verlaufTabelle.js:32` | Unter `tables` liest jedes `verlaufListe()` ohne Spanne bis zu 5 000 Zeilen in 10 RPC-Seiten ohne Cache. Auf Staging sind das 3,07 MB je Aufruf, und die Liste bleibt trotzdem abgeschnitten (16 703 Zeilen in 14 Tagen). Ausgelöst wird das bei **jedem Öffnen des Menüs** (App.jsx:4213, Abhängigkeit `menuOpen`), außerdem von Bilanz (4599), AkteAnsicht, LN-Management, RichtigstellungMarke und Erfahrung. | Vor dem Umlegen auf `tables`: Leser ohne Bedarf am ganzen Fenster auf Domäne oder Spanne begrenzen (Menü: nur `aktion,domaene` der letzten N Tage). Eine schmale RPC `verlauf_nutzung` (Zähler serverseitig) einführen. Cache für die Tabellen-Lesung wie `liveScheibenGemerkt`. | M, 6–8 h |
| 2 | hoch | `src/modules/verlauf/lohnMaske.js:26`; `supabase/migrations/20261029180400_r35_verlauf_je_domaene.sql:155`; `20261027040200_verlauf_eigen.sql:80` | Die Fixgehalt-Maske gilt nur im Browser. Bei leerer `drole` wird nichts maskiert (lokal geprüft: `""` → unmaskiert, `teamleiter`/`qm` → maskiert). `verlauf_seite` liefert `vorher/nachher` ungefiltert. Die Lesezeile `state:eventlog*` ist unscharf (Staging: `scharf=false`). Damit hat jedes Konto, das den KV liest, die Beträge roh im Netz. | `!drole` → maskieren (Whitelist wie `LOHN_JE_PERSON`). Serverseitig in `verlauf_seite` `vorher/nachher` für `buero_kondition*` ohne `sonder.verdienst_je_person` auf „—“ setzen. Lesezeile nach Schalter `tables` scharf stellen (Runbook Schritt 4). | S, 2–3 h |
| 3 | hoch | `src/lib/verlauf.js:885–955` (KV-Leser in `dual`); `supabase/migrations/20261026200700_p15_verlauf_append_only.sql:272` | In Prod (`dual`, auf Staging gemessen ebenfalls `dual`) zeigt der Schirm den KV. Dort ist `akteur` der Name, den der Client schrieb. Der serverseitig gesetzte Täter (`auth.uid()`, `akteur_name`) steht nur in der Tabelle, die nicht gelesen wird. Auf Staging haben 22 760 von 24 686 Verlauf-Zeilen (92 %) `akteur = null` (aus dem KV übernommen). | Für die Leitung „wer“ aus der Tabelle anzeigen, also Schalter `tables` (nach Befund 1). Bis dahin im Schirm kennzeichnen: „Name laut Gerät“. | M, 3–4 h (nach Nr. 1) |
| 4 | mittel | `supabase/migrations/20260717000003_event_log.sql:157`; `20260912140000_m1_planung_schichten_eigene_tabellen.sql:643` | `audit_zeile()` schreibt bei jedem UPDATE eine Zeile, auch wenn sich nichts ändert. `trg_90_updated_at` ändert immer `updated_at`, deshalb entsteht jedes Mal `{alt,neu}`. Staging: 7 490 von 13 445 Trigger-Updates (56 %) unterscheiden sich nur in `updated_at`/`version`. 23 850 Trigger-Zeilen in 7 Tagen, 37 MB Payload gesamt. Der Fix `fix/ma-bestaetigung-schleife` stopft nur `uebernahme_bestaetigungen`. | In `audit_zeile` bei UPDATE abbrechen, wenn `to_jsonb(old) - 'updated_at' - 'version' = to_jsonb(new) - …`, oder Trigger `when (old is distinct from new)`. Bank mit No-op-Upsert auf alle 73 `trg_99_audit`-Tabellen. | S, 2–3 h |
| 5 | mittel | `supabase/migrations/20260717000003_event_log.sql` (Policy `event_log_select`, Recht `verlauf.select`) | Die Trigger-Spur (`typ`, `tabelle`, `ref_id`, `akteur` uuid, `{alt,neu}`) hat **keinen Schirm**. `verlauf_seite` filtert `quelle_key='verlauf'`, und kein Client liest `event_log` direkt. „Wer hat Zeile X der Tabelle Y geändert“ beantwortet nur SQL. | Unter dem Verlauf ein Feld „Datenänderungen“ für master/chefin anlegen (RPC `event_log_zu(tabelle, ref_id)`, keyset, ≤ 200, Felddiff statt ganzer Zeile). | M, 6 h |
| 6 | mittel | `src/modules/lohn/repository.js:868–872`; `lohnMaske.js:12` | `lohn_kondition_gesetzt` schreibt den Stundensatz je benannter Person (`Fester Stundensatz: … €`, `details.wert`, `mitarbeiterId`) in `vorher/nachher`. Die Maske kennt nur `buero_kondition*`. Teamleiter und QM sehen ihn im Verlauf, obwohl `state:lohnsaetze` seit W4 `lohn.saetze_lesen` verlangt. | Entscheid Inhaber: Sätze je Person im Verlauf wie in `state:lohnsaetze` behandeln (`GEHALT_AKTIONEN` um `lohn_kondition_*` erweitern, Prüfung `lohn.saetze_lesen`). | S, 1–2 h |
| 7 | mittel | `src/modules/verlauf/components/VerlaufView.jsx:266`, `:490`; `src/lib/verlauf.js:1025` | „Archiv einblenden“ bei Zeitraum „alles“ (Standard) lädt das alte Archiv und alle Archiv-Tranchen ganz. Staging: 3,59 MB + 58 Tranchen mit 11,0 MB = **14,6 MB** auf einen Klick, größte Tranche 4,8 MB. Prod laut EGRESS-Bericht Archiv 35,0 MB (nicht selbst gemessen). | Archiv nur mit gewähltem Zeitraum anbieten, oder Standard „Monat“. Archiv-Knopf bei „alles“ sperren mit Hinweis „Zeitraum wählen“. | S, 1–2 h |
| 8 | mittel | `src/lib/verlaufTabelle.js:32–34` | Unter `tables` ist das Fenster auf 14 Tage und 5 000 Zeilen begrenzt, das Archiv ebenfalls auf 5 000. Auf Staging gab es bis zu 7 155 Einträge an einem Tag, also wäre selbst „Tag“ unvollständig. Der Schirm zeigt dann „unvollständig gelesen“, bietet aber keinen Weg weiter („Mehr laden“ ist nur Anzeige, `limit` 150). | „Weiter laden“ mit dem vorhandenen Keyset-Cursor (`_server`) statt fester 5 000. Prod-Volumen je Tag vor dem Schalter messen. | M, 3–4 h |
| 9 | klein | `src/modules/verlauf/components/VerlaufView.jsx:334` | Nach einer Richtigstellung wird `verlaufListe()` ohne Spanne gelesen. Die Grenze nach Zeitraum (OPT-01) entfällt für diese Lesung. | `verlaufListe(null, sp)` mit der aktuellen Spanne. | S, 0,5 h |
| 10 | klein | `src/modules/verlauf/components/VerlaufView.jsx` (Untertitel) | Der Text „Nur Lesen: ein Verlauf wird nie korrigiert“ steht neben dem Knopf „Korrektur eintragen“. Für Nutzer wirkt das widersprüchlich. | „Einträge werden nie geändert, eine Korrektur ist ein neuer Eintrag.“ | S, 0,2 h |

Zählung: 0 blockierend, 3 hoch, 5 mittel, 2 klein.

## Antworten auf die fünf Fragen

1. **Kann die Leitung nachvollziehen, wer wann was geändert hat?** Für Gesten in der App: ja. Der Schirm zeigt wer, wann, Bereich, Aktion, vorher → nachher und Grund, mit Filtern, CSV und Richtigstellung. Einschränkungen: Das „wer“ stammt in `dual` vom Client (Nr. 3), und die Trigger-Spur der Tabellen ist unsichtbar (Nr. 5).
2. **Ist die Lesung begrenzt?** Nach Einträgen ja: KV-Fenster 500 (`verlauf.js:172`), Tabelle 5 000 in Seiten zu 500. Nach Bytes nicht. Der Server begrenzt nur die Schreibung (`vorher/nachher` ≤ 4 000 Zeichen, `details` ≤ 64 KB). Bei „alles“ und eingeblendetem Archiv liest der KV-Weg das Archiv ganz (Nr. 7).
3. **Wird der Euro-Betrag je Rolle maskiert?** Nur das Fixgehalt (`buero_kondition*`), nur im Browser, und bei leerer Rolle gar nicht (Nr. 2). Stundensätze je Person werden nicht maskiert (Nr. 6). `details.abweichungCent`/`satzCentProStunde` maskiert nur `verlauf_seite`, also erst unter `tables`.
4. **Wie viel Egress?** Siehe Messungen. Heute (`dual`) ist der Schirm billig, solange das Archiv zu bleibt. Teuer ist der Archiv-Klick (14,6 MB Staging). Unter `tables` wird jeder Leser ohne Spanne zu rund 3 MB (Nr. 1).
5. **Sind die Verlauf-Anteile der Köpfe der größte Egress-Posten?** **Nein.** Die D2-Aussage „vor allem `verlauf`“ kommt aus der synthetischen Welt: `d2-egress.mjs` füllt jede Fiche mit `verlauf`-Einträgen bis zur Zielgröße auf. Auf Staging wiegt `verlauf` in den Fiches (ohne `tabellen`) nur 0,22 MB von 4,81 MB (4,6 %). Größter Posten ist `zuErgaenzen` mit 2,52 MB (52 %), danach `felder` mit 1,05 MB (die Kopf-Regel kürzt `felder` noch). Das Ereignis-Journal (`state:eventlog*`/`event_log`) gehört nicht zu den Köpfen. → Nachricht an K3/D2: In den Köpfen ist `zuErgaenzen` der Hebel, nicht `verlauf`.

## Fehlende Schirme (vollständig für den Bereich)

1. **Datenänderungen der Tabellen** (Trigger-Spur `event_log` mit `{alt,neu}`): Das Recht `verlauf.select` gibt es, einen Schirm nicht (Nr. 5).
2. **Weiter laden über 5 000 hinaus** (unter `tables`): Nach dem Hinweis „unvollständig gelesen“ endet der Weg (Nr. 8).
3. **Geschichte einer einzelnen Zeile** („Historie dieser Schicht / dieses MA“): Der Index `event_log_ref_idx (tabelle, ref_id)` existiert, aber kein Knopf in Plan, Stammdaten oder Bestätigung führt dorthin.
4. **Archiv-Zähler unbekannt:** Ohne `state:eventlog_archiv_stand` zeigt der Knopf keine Zahl. Gewollt (OPT-02), es gibt aber auch keine Möglichkeit, den Zähler anzulegen. Klein.

Nicht fehlend: Filter, Suche, CSV, Richtigstellung, Domänen-Verlauf für Nicht-Leitung (`nurDomaenen`). Alle UI-Texte im Schirm sind deutsch (keine französischen oder englischen Texte gefunden).

## Messungen

**Staging, nur lesend, 30.10.2026. Kein Prod-Wert.** Bytes = `octet_length` in der Datenbank, unkomprimiert, ohne HTTP-Kopf.

| Größe | Wert |
|---|---|
| `read_from.verlauf` | `dual` |
| `state:eventlog` (Tag) | 1 Zeile, 444 B, 1 Eintrag |
| `state:eventlog_tag_*` (Fenster) | 13 Zeilen, 346 KB, 651 Einträge |
| `state:eventlog_archiv` (alt, fest) | 3,59 MB, 7 349 Einträge |
| `state:eventlog_archiv_tag_*` | 58 Zeilen, 11,0 MB, 19 348 Einträge, größte 4,8 MB |
| `event_log` Verlauf-Zeilen | 24 686, davon 16 703 in 14 Tagen, Ø 368 B; max. 7 155 an einem Tag |
| `event_log` Verlauf-Zeilen ohne `akteur`-uid | 22 760 (92 %) |
| `event_log` Trigger-Zeilen | 33 577, davon 23 850 in 7 Tagen, Payload 37,0 MB |
| Trigger-UPDATEs ohne Änderung (nur `updated_at`/`version`) | 7 490 von 13 445 (56 %) |
| Top-Tabellen Trigger, 7 Tage | `schicht_zeilen` 6 899, `schichten` 5 962, `schicht_bestaetigungen` 4 143, `wochen_bestaetigungen` 1 901, `role_permissions` 1 376 |
| Simuliert `verlauf_seite` Fenster (14 T, 5 000) | 5 000 Zeilen, 3,07 MB |
| Simuliert `verlauf_seite` Archiv (5 000) | 5 000 Zeilen, 2,71 MB |
| Fiches `state:dokumente` ohne `tabellen` | 1 234 Fiches, 4,81 MB; `zuErgaenzen` 2,52 MB, `felder` 1,05 MB, `verlauf` 0,22 MB (max. 13 Schritte) |
| Lesezeile `state:eventlog*` | `ansicht.verlauf`, `scharf = false` |

**Lokal gemessen, kein Prod-Wert:** `gehaltMaskieren` je Rolle: `""` → unmaskiert; `teamleiter`, `qm`, unbekannte Rolle → maskiert; `master`/`chefin`/`lohn` → offen. `lohn_kondition_gesetzt` → bei keiner Rolle maskiert.

Egress je Szenario (aus Code und den Staging-Größen abgeleitet, nicht am Draht gemessen):

| Szenario | `dual` (heute) | `tables` (nach Schalter) |
|---|---|---|
| Verlauf öffnen, „alles“ | Tages-Tranche + Fenster-Tranchen (≈ 0,35 MB, 120 s gecacht) + Zähler | ≈ 3,07 MB, 10 RPC, abgeschnitten |
| „Archiv einblenden“ bei „alles“ | ≈ 14,6 MB (Prod laut Bericht ≈ 35 MB) | ≈ 2,7 MB, abgeschnitten |
| Menü öffnen (jede Dispo-Rolle) | Tages-Tranche (Version geprüft) + Tranchen-Cache | ≈ 3,07 MB je Öffnen |

## Nicht geprüft / unsicher

- **Prod nicht gelesen.** Prod `dual` ist nur aus `20261030390100_ext32_eventlog_stand_server.sql` und dem Runbook übernommen. Prod-Volumen je Tag und die Archivgröße (35 MB) stammen aus Berichten und sind nicht nachgemessen.
- Staging-Daten enthalten Prüf-Bots. Die 7 155 Einträge an einem Tag und die 56 % No-op-Updates können Prod über- oder unterzeichnen.
- Boot- und Interaktionszeiten (390 px, Desktop, kalt/warm) wurden **nicht** gemessen (kein Browser-Lauf). Die Richtigstellung wurde nicht durchgeklickt.
- Ob `session.drole` in Prod je leer ist (Bedingung von Nr. 2, Weg 1), ist ungeprüft. Der Rohdaten-Weg (KV lesbar) gilt unabhängig davon.
- Die MA-Schreibregel `state:eventlog` = `anhaengen, prefix_weg` (`20261027035900`, Zeile 1049): Ob ein MA damit ältere Fenster-Einträge ohne Archivierung entfernen kann, wurde nicht ausprobiert.
- Die anderen 28 `uebernahme_*`-Funktionen ohne `IS DISTINCT FROM`: Nur `uebernahme_bestaetigungen` wird je Schreibung über den Spiegel gerufen. Die übrigen gelten als einmalige Übernahmen, wurden aber nicht einzeln verifiziert.
