# tagesbericht:aufbewahrung_loeschen

**Schlüssel:** `app_config.read_from["tagesbericht:aufbewahrung_loeschen"]` — nur der Wert `"an"` schaltet ein; fehlend, `"aus"` oder jeder andere Wert (`"AN"`, `true`, `"ja"`, `null` …) = **AUS**. Ein eigener Schlüssel, NUR für den **echten** Löschlauf der Aufbewahrung (A+1c, Durchsicht TB.2 von `34f37f969b`): `tagesbericht:datenschutz` (A+1a) und `tagesbericht:modul` schalten ihn weder ein noch aus.
**Leser:**
- Server, A+1b: `public.tagesbericht_aufbewahrung_purgen(p_stichtag, p_ausfuehren)` (Migration `supabase/migrations/20261125110000_tagesbericht_aufbewahrung.sql`) liest den Schlüssel direkt, und nur beim echten Lauf (`p_ausfuehren => true`). Der Probelauf (Standard) braucht keinen Schlüssel — nur `service_role`.
- Client: keiner. Kein Bildschirm, kein RPC des Clients (`EXECUTE` nur `service_role`).
**Eintrag:** `docs/schalter/ETAT-CIBLE.json` (der Schlüssel wird von einer Migration gelesen).
**Rückweg komplett (nie von selbst gespielt):** `supabase/rollback/20261125110000_tagesbericht_aufbewahrung_inverse.sql` (die Funktion fällt; `tagesbericht_loeschprotokoll` bleibt mit seinen Zeilen).
**Vertrag:** `docs/tagesbericht/VERTRAG-STUFE-A.md` §2 ter (`Loeschlauf`).

## Stand bei der Lieferung

- Im Repository: der Schlüssel steht in KEINER Migration und in keinem Seed → jede frische Datenbank ist **AUS**.
- **Wert bei der Setzung: `"aus"`.** M8 schreibt ihn bei der Setzung von `20261125110000` ausdrücklich (Staging, dann Produktion) und stellt `prod` / `staging` in `ETAT-CIBLE.json` im selben Zug auf `"aus"`. Bis dahin steht die Zeile auf `null` (= AUS, Schlüssel fehlt: der Zustand einer frischen Datenbank, wie bei `tagesbericht:datenschutz`).
- **Wer schaltet ein:** **M8 allein**, und erst NACHDEM M8.ersatz-m3 auf **Staging** die Zahlen VORHER / NACHHER eines Laufs durchgesehen hat (Probelauf, dann echter Lauf; beide Rückgaben im Setzungsbericht). Vor dem 01.01.2030 ist nichts fällig: es gibt keinen Grund, ihn früher einzuschalten.
- **Rückweg:** Wert `"aus"` per `UPDATE`, **nie** ein Entfernen des Schlüssels.

## Warum

Entscheid §0 Q5 des Inhabers: Aufbewahrung „Ende des Jahres + 3 Jahre“ mit echter Löschung danach — benannte Ausnahme zu „nie DELETE“. Bis A+1b schaltete derselbe Schlüssel `tagesbericht:datenschutz` die tägliche Auskunft / das Schwärzen (A+1a) **und** den echten Löschlauf: wer A+1a für die Personen einschaltete, machte die Löschung möglich. Die „getrennte Setzung“ stand im Kopf der Migration, der Code hielt sie nicht (Durchsicht TB.2). Ein eigener Schlüssel trennt die beiden Akte.

## AUS (Schlüssel fehlt, `"aus"` oder ein anderer Wert)

- `tagesbericht_aufbewahrung_purgen(…, true)` lehnt ab (`42501` „Löschen nur mit tagesbericht:aufbewahrung_loeschen = an“): nichts gelöscht, **kein** Protokoll — auch wenn `tagesbericht:datenschutz` und `tagesbericht:modul` auf `"an"` stehen.
- Der Probelauf (`tagesbericht_aufbewahrung_purgen()`) zählt nur: `vorher`, `faellig`, `nachher` (= `vorher`), eine Zeile in `tagesbericht_loeschprotokoll` (nur Zahlen). **Ohne Sperre**: die tägliche Erfassung wird nie blockiert.

## AN (`"an"`)

- Der echte Lauf (`p_ausfuehren => true`) sperrt die **16 Tabellen** der geschlossenen Liste (Stand `20261125430000`, siehe „Geschlossene Liste — 16 Tabellen und die Ablauf-Spuren“ unten; SHARE ROW EXCLUSIVE bis zum Ende der Transaktion) und mit `FOR UPDATE`, in dieser Reihenfolge: `state:ketten`, `state:koordination`, `state:aufgabenerinnerung`, `state:aufgabenerinnerung-zurueck`, die Tranchen des Journals, die „funktion_folge:“ enthalten (Reihenfolge der Schlüssel), ihre Kopie in `archiv.eventlog_kv_tage`, zählt VORHER, löscht in der dort genannten Reihenfolge alles, was vor der Grenze fällig ist, zählt NACHHER. `grenze = 01.01.(Jahr(Stichtag) − 3)`: ein Tag des Jahres J bleibt bis 31.12.(J+3). (Bis `20261125110000` waren es drei Tabellen: `tagesbericht_eintraege`, `tagesbericht_tage`, `tagesbericht_erinnerungen`.)
- `vorher − geloescht = nachher` und `geloescht = faellig`, sonst `P0001` und **alles** zurück (nichts gelöscht, kein Protokoll). Wiederholbar: ein zweiter Lauf löscht 0.
- Nie die Stammdaten, `event_log`, Lohn, Zeit, Urlaub, Abwesenheit. Außerhalb der Liste **nur** die Spuren der fälligen Abläufe: in `state:ketten` die fälligen Ablauf-Dossiers (`funktion_folge`, `20261125410000`), in `state:koordination` die Aufgaben der Schritte genau dieser Dossiers (`20261125420000`), und deren Verlauf und Erinnerungen (`20261125430000`: Tranchen `state:eventlog*` und ihre Kopie `archiv.eventlog_kv_tage`, `state:aufgabenerinnerung`, `-zurueck`; **keine** Benachrichtigung — Entscheid M8, sie folgen S2); jede andere Kette, Aufgabe, jeder andere Eintrag und Schlüssel bleibt. Kein neues Recht.

## Vor AN zu wissen (Verdikte k97p zu `20261125420000` und `20261125430000`; Stand `20261125430000`)

- **NIT4 — jsonb schreibt neu.** Jeder geschriebene Schlüssel (`state:ketten`, `state:koordination`, die Tranchen `state:eventlog*`, `state:aufgabenerinnerung*`, die Kopie in `archiv.eventlog_kv_tage`) wird als `jsonb::text` zurückgeschrieben: gleicher Inhalt, aber Reihenfolge der Schlüssel und Leerzeichen anders (wie schon in `20261125270000` / `410000`). Ein Fingerabdruck über den TEXT eines solchen Wertes ändert sich also. Die Kopie `archiv.eventlog_kv_tage` bekommt im selben Lauf `md5` und `octets` des neuen Textes (gleich dem neuen `app_state`-Text, die Parität bleibt); der Verweis einer ausgelagerten Tranche (`{"t20_ausgelagert":…,"md5":…}`) bleibt stehen, sein `md5` ist danach veraltet (gelesen wird nur das Präfix), `kv_version` der Kopie ebenso.
- **NIT7 — gespeicherte Eingaben ohne Netz (R4).** Ein Gerät, das ohne Netz eine Geste zu einem Ablauf gemerkt hat, kann sie nach dem Lauf nachsenden: eine Aufgabe (`state:koordination`), eine Erinnerung oder einen Verlaufseintrag (Warteschlange `verlauf:offen` → Verlaufstabelle `event_log`, dort nach 6 Monaten gelöscht). Geringes Risiko (die Dossiers sind älter als 3 Jahre), aber offen.
- **NIT8 — zusammen setzen.** `20261125410000`, `20261125420000` und `20261125430000` zusammen setzen, **ohne** echten Lauf dazwischen: ein Lauf nur mit 410000 lässt Aufgaben ohne Dossier zurück, die 420000 nie mehr findet; ein Lauf ohne 430000 lässt den Verlauf und die Erinnerungen der gelöschten Dossiers zurück, die 430000 nie mehr findet (die Kennzeichen sind dann aus `state:ketten` verschwunden). Rückweg in umgekehrter Reihenfolge (430000, 420000, 410000).
- **Sperren (G2c).** Der echte Lauf sperrt mit dem Schlüssel AN auch das Journal (`state:eventlog*` mit „funktion_folge:“) und die beiden Register der Erinnerungen bis zum Ende der Transaktion: ein Verlaufseintrag, den der Server in derselben Zeit in den KV kopiert (U1, nur bei `verlauf = dual`, `schreib_zeile.eventlog = ein` und `verlauf:kv = aus`), wartet kurz. Reihenfolge immer `state:ketten` → `state:koordination` → … → Journal (keine Funktion sperrt umgekehrt).
- **Was bleibt (G2c, Verdikt P2B R1 und NIT10).** Eine Sammel-Erinnerung (`aufgabe_erinnert` ohne `ref`), die auch andere Aufgaben nennt, bleibt; sie nennt die Kennung der Aufgabe (mit dem Anlass-Kürzel, einem freien Text, der einen Namen enthalten kann), `akteur` (wer die Erinnerung ausgelöst hat) und den Tag. In der Verlaufstabelle (`event_log`) geht sie nach 6, spätestens 8 Monaten (S2). In den Tranchen des KV-Journals (`state:eventlog*`, Kopie `archiv.eventlog_kv_tage` ohne DELETE) hat sie **keine** Frist. Das KV-Journal wird geschrieben:
  - vom **Server**, wenn `read_from.verlauf = "dual"` **und** `schreib_zeile.eventlog = "ein"` **und** `verlauf:kv = "aus"` (`eventlog_schreib_zeile_an()`, U1 v2: jede Zeile von `event_log` wird in den KV kopiert);
  - von einem **Client** im Rückfall: Karte (`app_config`) unbekannt oder unlesbar (`verlaufModus` = „kv“), Tür `verlauf_anhaengen` fehlt, oder Karte noch nicht gelesen, keine frühere Karte und die Tabelle lehnt ab („rien ne se perd“, `src/lib/verlauf.js`); gemessen in Prod am 01.–03.11 vor dem Fix perf-0311.
  - **Gemessen von M8 in Prod (lesend, 26.11.2026, 11:36Z):** `verlauf = "tables"`, `verlauf:kv = "aus"`, kein Schlüssel `schreib_zeile.*eventlog*`, `verlauf:archiv_tabelle = "an"` → der Server schreibt den KV nicht; der Rückfall eines Clients bleibt möglich, aber selten. Deshalb sagt der Art. 13: „In der Verlaufstabelle … spätestens nach acht Monaten …; liegt sie ausnahmsweise im älteren Verlaufsspeicher der App, wird sie dort nicht nach einer festen Frist gelöscht.“ Eine feste Frist dafür ist eine Entscheidung der Inhaberin (offen).
  - **Neu prüfen** vor jedem Wechsel von `verlauf` auf `"dual"` oder von `schreib_zeile.eventlog` auf `"ein"`, und vor `tagesbericht:datenschutz` AN.
- **NIT5 — Vorschau der GF.** Der Text v2 erscheint auch in der Vorschau unter `tagesbericht:datenschutz_angaben`: steht dieser Schlüssel auf `"an"`, sieht die GF den neuen Text schon mit dem Client.
- **NIT6 — Prod nicht gelesen.** Registrierung, Textfassung, Zählungen von `state:koordination` und des Journals in Prod hat die Relecture nicht gelesen (Lesezugriff abgelehnt); nur die `read_from`-Werte oben hat M8 gelesen.
- **NIT9 — Ende ohne Verlauf.** Das Ende eines Dossiers zählt die Daten des Verlaufs und der Erinnerungen nicht (z. B. eine gelöschte Aufgabe, `aufgabe_geloescht`, oder Erinnerungen einer offenen Aufgabe): Einträge, die jünger als 3 Jahre sind, können mit einem alten Dossier gehen. Früher gelöscht, nie später; enger als „letzte Bearbeitung … einer seiner Aufgaben“.
- **NIT11 — Benachrichtigungen.** `state:notifstatus` (Gelesen-/Quittiert-Marken je Kennung, also je Aufgabe) hat keine Frist und wird nicht genannt; `state:notifv2` (KV-Kopie, nur Obergrenze) bleibt richtig beschrieben, solange `notifications:kv = aus` (mit R1 neu lesen).
- **NIT12 — Cron `verlauf-archiv-tage` (04:23 UTC).** Eine Kopie, die vor dem Commit des Laufs startet, kann den alten Wert einer nicht ausgelagerten Tranche in `archiv.eventlog_kv_tage` zurückschreiben; der nächste Cron korrigiert. Den echten Lauf nicht um 04:23 UTC starten.

## Stichtag

- Standard: heute (Berlin). In der Zukunft → `22023`. **Vor dem 01.01.2026** (vor dem ersten Tag des Tagesberichts) → `22023` (A+1c). Beides ohne Protokoll.

## Bekanntes, angenommenes Risiko — Übernahme der Mappe

`tagesbericht_import` (`20261124220000`, OUI k97p, in A+1c **nicht** geändert) nimmt Tage ab dem 01.01.2026 an, ohne `grenze` zu beachten. Eine Übernahme der Mappe (`quelle = 'classeur'`) NACH einem echten Löschlauf würde bereits fällige Tage neu anlegen (bis zum nächsten Lauf). Vor dem 01.01.2030 ohne Wirkung (nichts ist fällig). Betrieb: nach einem echten Löschlauf keine Übernahme mehr; ein weiterer Lauf (Probe, dann echt) löscht sie. Eine Sperre im Import kommt, wenn gewollt, mit ihrer **eigenen** Migration (Durchsicht M3).

## Beweise

- `src/modules/tagesbericht/__tests__/aufbewahrung-pglite.test.js` — ⓐ nur service_role, ⓑ Probelauf als Standard (auch mit allen Schlüsseln an), ⓑbis Protokoll „nie löschen“: `service_role` nur SELECT und INSERT, UPDATE / DELETE / TRUNCATE → 42501 (FIX5), ⓒ Stichtag in der Zukunft 22023, ⓒbis Stichtag 2025-12-31 → 22023 (Probe wie echt; 01.01.2026 angenommen), ⓓ echter Lauf ohne `aufbewahrung_loeschen` (fehlt, `"aus"`, andere Werte, nur Modul) 42501, ⓓbis `datenschutz = an` aber `aufbewahrung_loeschen` fehlt → 42501 (und der Migrationstext liest `tagesbericht:datenschutz` nicht mehr), ⓔ angenommen mit dem eigenen Schlüssel allein (Fälligkeit 31.12.2026 gelöscht, 01.01.2027 bleibt), ⓔbis falsche Zählung → P0001, ⓕ geschlossene Liste, ⓖ Wiederholung 0, ⓘ Sperre nur im echten Lauf (`pg_locks` der Transaktion), ⓗ Hin / Rück / Wieder-hin.

## Vor dem Einschalten

1. `20261125110000` auf Staging gesetzt (M8), Schlüssel auf `"aus"` geschrieben.
2. Auf Staging: Probelauf, dann — Schlüssel kurz `"an"` — echter Lauf; M8.ersatz-m3 sieht die Zahlen VORHER / NACHHER durch; Schlüssel zurück auf `"aus"`.
3. Produktion: Migration setzen, Schlüssel `"aus"`; einschalten nur zum Lauf, und nur M8:

```sql
update public.app_config set value = value || '{"tagesbericht:aufbewahrung_loeschen":"an"}'::jsonb where key = 'read_from';
select public.tagesbericht_aufbewahrung_purgen();               -- Probelauf: „faellig“ lesen
select public.tagesbericht_aufbewahrung_purgen(null, true);     -- echt: vorher / geloescht / nachher
update public.app_config set value = value || '{"tagesbericht:aufbewahrung_loeschen":"aus"}'::jsonb where key = 'read_from';
```

4. Sonde (`docs/schalter/sonde-etat-cible.sql`) und `ETAT-CIBLE.json` im selben Zug auf den gesetzten Wert.

## Rückweg — Wert `"aus"`, nie ein Entfernen

```sql
update public.app_config set value = value || '{"tagesbericht:aufbewahrung_loeschen":"aus"}'::jsonb where key = 'read_from';
```

- Wirkung: sofort am Server (nächster Aufruf).
- **Keine Daten werden entfernt**: das Löschprotokoll bleibt. Was nach Ablauf gelöscht wurde, kommt nicht zurück (das ist der Zweck).

## Geschlossene Liste — 16 Tabellen und die Ablauf-Spuren (Stand `20261125430000`)

Letzter Schreiber von `tagesbericht_aufbewahrung_purgen`: `20261125110000` (A+1b, 3 Tabellen) → A+3 `20261125310000` (12) → D4 `20261125320000` (13) → E4-Purge `20261125360000` (15) → G1-Purge `20261125370000` (**16**) → R4 `20261125390000` (16 ; nur die Regel des Fensters und seiner Übergabe-Notizen ändert sich) → G2 `20261125410000` (16 + die Ablauf-Dossiers in `state:ketten`) → G2b `20261125420000` (16 + die Dossiers + die Aufgaben ihrer Schritte in `state:koordination`) → G2c `20261125430000` (dazu Verlauf und Erinnerungen dieser Dossiers; keine Benachrichtigung). Gleicher Schlüssel, gleiche Frist, Probelauf als Standard, gleiche Zählung (`vorher − geloescht = nachher`, im echten Lauf `geloescht = faellig`, sonst `P0001` und alles zurück). Das Protokoll zählt die 16 Tabellen, `tagesbericht_ablauf_dossiers`, `tagesbericht_ablauf_aufgaben`, `tagesbericht_ablauf_verlauf`, `_verlauf_archiv`, `_erinnerungen` (nur Zahlen).

**Ablauf-Dossiers, ihre Aufgaben und ihr Verlauf (G2 `20261125410000`, G2b `20261125420000`, G2c `20261125430000`; Einzelheiten und die genaue Liste der Verlaufseinträge in `tagesbericht-ablauf.md`):** ein Dossier `funktion_folge` von `state:ketten` ist fällig, wenn `coalesce(Ende, Beginn) < grenze` (Ende = letzte datierte Tatsache des Ablaufs). Mit ihm gehen die Aufgaben `kette:<Dossier>:folge_<n>` seiner Schritte aus `state:koordination.todos` — nur diese; die anderen Ketten, Aufgaben und Teile der Schlüssel bleiben in ihrer Reihenfolge. Je Schlüssel eine Schreibung unter der gelesenen Version (`FOR UPDATE`, sonst `PT409`). `state:ketten` unlesbar → nichts; `state:koordination` unlesbar, `todos` null oder kein Array → kein Dossier, keine Aufgabe; fehlt sie → Dossiers nach ihren eigenen Daten, keine Aufgabe. Mit den Dossiers gehen (G2c) ihre Verlaufseinträge (`kette_*` zum Dossier, `aufgabe_*` zu seinen Aufgaben, eine Sammel-Erinnerung nur, wenn sie allein solche Aufgaben nennt — in `state:eventlog*` und `archiv.eventlog_kv_tage`), und die Erinnerungen ihrer Aufgaben. Nicht gelöscht: `event_log` (S2: 6 Monate), die Benachrichtigungen (`notifications`, `state:notifv2`, `state:notifstatus` — Entscheid M8; die Tabelle folgt S2: 6, spätestens 8 Monate), eine Sammel-Erinnerung, die auch andere Aufgaben nennt, `state:eventlog_archiv_stand`, `demo:*`, die Vorlagen. Bancs: `purge-ablauf-pglite`, `purge-ablauf-aufgaben-pglite`, `purge-ablauf-verlauf-pglite`. Rückweg: `supabase/rollback/20261125430000_tagesbericht_purge_ablauf_verlauf_inverse.sql` (Körper von `20261125420000` aufs Byte), dann `…420000…_inverse.sql`, dann `…410000…_inverse.sql`; schon Gelöschtes kommt nicht zurück.

Reihenfolge der DELETE (= Reihenfolge, die die Fremdschlüssel verlangen; jede Zeile nennt, wann sie fällig ist):

1. `tagesbericht_eintraege` — Einträge eines Tages mit `datum < grenze` (auch archiviert).
2. `tagesbericht_tage` — `datum < grenze`.
3. `tagesbericht_erinnerungen` — `tag < grenze`.
4. `tagesbericht_rueckmeldungen` — `datum < grenze`.
5. `tagesbericht_faden_gelesen` — `datum < grenze`.
6. `tagesbericht_gf_punkte` — `datum < grenze`.
7. `tagesbericht_weitergaben` — `datum < grenze`.
8. `tagesbericht_ziel_messpunkte` — `datum < grenze`, oder ihr Ziel ist fällig.
9. `tagesbericht_ziel_schritte` — ihr Ziel ist fällig.
10. `tagesbericht_zielgespraech_ziele` — die Verknüpfungen eines fälligen Zielgesprächs (vor den Gesprächen und vor den Zielen).
11. `tagesbericht_zielgespraeche` — `datum < grenze`.
12. `tagesbericht_auftrag_empfang` — `datum < grenze` (Tag der Quittung). Der Auftrag selbst (`tagesbericht_auftraege`) bleibt.
13. `tagesbericht_ziele` — fällig, siehe die Regel unten.
14. `tagesbericht_absagen` („Kann nicht vertreten“) — `datum < grenze`.
15. `tagesbericht_uebergaben` — der letzte Tag ihres Fensters (`bis`, sonst der Tag der Archivierung des Fensters) liegt vor der Grenze, **oder** ihr Fenster ist nach Nr. 16 fällig (`coalesce(bis, von) < grenze`, R4); vor `tagesbericht_fenster` gelöscht (Fremdschlüssel ohne ON DELETE) — kein gelöschtes Fenster behält eine Notiz.
16. `tagesbericht_fenster` — `coalesce(bis, von) < grenze`: mit `bis` wie bisher `bis < grenze`; **ohne** `bis` („bis auf Weiteres“) fällig, wenn sein Beginn `von` vor der Grenze liegt (R4, `20261125390000`).

**Regel Zielgespräch / Ziel (E4, `20261125360000`):** Ein Zielgespräch ist fällig, wenn `datum < grenze` (der Tag des Gesprächs; auch Vorbereitung, Protokoll und Stellungnahme gehen mit ihm). Ein Ziel ist fällig, wenn `bis < grenze` — **außer** es wird von einem bleibenden Eintrag (`ziel_id`), von einem bleibenden Ziel (`folgt_auf`) oder von einem **bleibenden Zielgespräch** zitiert: dann bleibt es, und mit ihm seine ganze Kette `folgt_auf` (rekursiv), seine Meilensteine und die Verknüpfung des bleibenden Gesprächs. Nichts wird umgeschrieben, um ein Ziel freizugeben; der Lauf hebt nie `23503`.

Nie in der Liste: Stammdaten (Funktionen, Themen, Zuordnungen, Personen, Signale, Einstellungen, `tagesbericht_funktion_abteilungen`), `tagesbericht_lernentscheide` (ohne Person), das Löschprotokoll, `tagesbericht_auftraege` (siehe R-c), Lohn, Zeit, Urlaub, Abwesenheiten der Personalabteilung, `event_log`, `app_state` außer den fälligen Ablauf-Dossiers in `state:ketten`, den Aufgaben ihrer Schritte in `state:koordination` und deren Verlauf und Erinnerungen (siehe oben); keine Benachrichtigung.

### Entscheidungen der Inhaberin

- **R3 — Kette `folgt_auf` — entschieden (Inhaberin, QCM): behalten.** Ein fälliges Ziel, das ein bleibendes Ziel (oder seit `20261125360000` ein bleibendes Zielgespräch) zitiert, bleibt mit seiner ganzen Kette `folgt_auf` — ohne Obergrenze. Eine lange Kette hält also Ziele weit über J+3 hinaus. Keine Änderung am Code.
- **R4 — Fenster „bis auf Weiteres“ — entschieden (Inhaberin, QCM): gelöscht 3 Jahre nach seinem Beginn** (`20261125390000`). Ein Abwesenheitsfenster ohne `bis` ist fällig, wenn `coalesce(bis, von) < grenze` — also wenn sein Beginn `von` vor der Grenze liegt, auch ohne Ende; mit seinen Übergabe-Notizen (alle, vor dem Fenster gelöscht). Ein Fenster mit `bis`: unverändert `bis < grenze`. Die Notizen archivierter Fenster folgen weiter ihrer bisherigen Regel (letzter Tag = `bis`, sonst Tag der Archivierung). **Von der Inhaberin angenommene Folge:** eine Abwesenheit, die seit mehr als 3 Jahren noch läuft, verschwindet — und mit ihr ihre Vertretung (D1). Rückweg: `supabase/rollback/20261125390000_tagesbericht_purge_fenster_offen_inverse.sql` (Körper von `20261125370000` aufs Byte; schon Gelöschtes kommt nicht zurück). Banc: `purge-fenster-offen-pglite`.
- R-c — entschieden (Inhaberin): Weg 1, `erstellt_von` in 20261125260000 entfernt; `tagesbericht_auftraege` speichert keine Absender-Kennung.

**Zusammenführung (Integration TB.2, tb2/int2):** Dieser Abschnitt ersetzt die Aufzählung von A+3 mit „12 Tabellen“ (unten nur noch als Verlauf); die Übergabe-Notizen von D4 (Nr. 15) beschreibt außerdem `tagesbericht-uebergabe.md`.

## Verlauf: A+3 — geschlossene Liste erweitert (`20261125310000`, 12 Tabellen; ersetzt durch den Abschnitt oben)

Gleicher Schlüssel, gleiche Frist (Jahresende + 3 Jahre), Probelauf als Standard. Zusätzlich gelöscht werden: Rückmeldungen,
gelesene Fäden, „Braucht GF“, Weitergaben (Tag < Grenze); Messpunkte (Tag < Grenze), Meilensteine und Ziele, deren Zeitraum vor
der Grenze endet (ein Ziel bleibt, solange ein bleibendes Ziel oder ein bleibender Eintrag darauf verweist); „Kann nicht
vertreten“ (Tag < Grenze) und Abwesenheitsfenster, die vor der Grenze enden („bis auf Weiteres“ nie). Nie: Stammdaten, Lohn,
Zeit, Urlaub, Abwesenheiten der Personalabteilung, event_log, app_state (Stand A+3 ; seit `20261125410000` / `20261125420000` siehe oben). Das Protokoll zählt die 12 Tabellen (vorher, fällig,
gelöscht, nachher).
