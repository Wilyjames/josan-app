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

- Der echte Lauf (`p_ausfuehren => true`) sperrt die drei Tabellen der geschlossenen Liste (`tagesbericht_eintraege`, `tagesbericht_tage`, `tagesbericht_erinnerungen`; SHARE ROW EXCLUSIVE bis zum Ende der Transaktion), zählt VORHER, löscht jeden Tag mit `datum < grenze` (mit seinen Einträgen, auch archiviert) und jede Erinnerung mit `tag < grenze`, zählt NACHHER. `grenze = 01.01.(Jahr(Stichtag) − 3)`: ein Tag des Jahres J bleibt bis 31.12.(J+3).
- `vorher − geloescht = nachher` und `geloescht = faellig`, sonst `P0001` und **alles** zurück (nichts gelöscht, kein Protokoll). Wiederholbar: ein zweiter Lauf löscht 0.
- Nie die Stammdaten, `event_log`, `app_state`, Lohn, Zeit, Urlaub, Abwesenheit. Kein neues Recht.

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

## A+3 — geschlossene Liste erweitert (`20261125310000`)

Gleicher Schlüssel, gleiche Frist (Jahresende + 3 Jahre), Probelauf als Standard. Zusätzlich gelöscht werden: Rückmeldungen,
gelesene Fäden, „Braucht GF“, Weitergaben (Tag < Grenze); Messpunkte (Tag < Grenze), Meilensteine und Ziele, deren Zeitraum vor
der Grenze endet (ein Ziel bleibt, solange ein bleibendes Ziel oder ein bleibender Eintrag darauf verweist); „Kann nicht
vertreten“ (Tag < Grenze) und Abwesenheitsfenster, die vor der Grenze enden („bis auf Weiteres“ nie). Nie: Stammdaten, Lohn,
Zeit, Urlaub, Abwesenheiten der Personalabteilung, event_log, app_state. Das Protokoll zählt die 12 Tabellen (vorher, fällig,
gelöscht, nachher).
