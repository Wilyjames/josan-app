# Schalter `kraftstoff:lexoffice_schon_da_1208` (Client + Server + Edge) — Tankbelege, die schon in Lexoffice sind

08.12.2026, M3, Branche `m3/lexoffice-schon-da-1208` (ab `494e532fb8`). Inhaberin (wörtlich): « les Tankbeleg qui sont déjà
dans Lexoffice doivent être signalés dans l'app.. quand un Beleg est déjà dans Lexoffice ça doit être signalé ».

## Was AN tut
1. **Von der App gesendet** (`status = gesendet` oder `lexoffice_voucher_id` gesetzt): grüne Pastille
   „In Lexoffice ✓ (TB-…, TT.MM.JJJJ)“ (Sendetag in Berlin, sonst Belegdatum) — **kein** Freigabe-Knopf. Die bestehende
   explizite Reprise („Erneut an Lexoffice freigeben“) einer Einheit mit Voucher zeigt „Achtung: bereits in Lexoffice …
   es wird kein zweiter Beleg angelegt, nur fehlende Anhänge werden nachgereicht“.
2. **Schon in Lexoffice auf anderem Weg** (z. B. von Hand hochgeladen, andere Nummer): die Edge-Funktion fragt VOR dem
   Anlegen `GET /v1/voucherlist?voucherType=purchaseinvoice,purchasecreditnote&voucherStatus=any&voucherDateFrom=<Datum−3>&voucherDateTo=<Datum+3>`
   (Seiten à 250, höchstens 8; Liste je Lauf gecacht; 2 Anfragen/s). Treffer = gleicher `totalAmount` auf den Cent und
   Datum ±1 Tag; ausgeschlossen: `voided` und Belege mit einer **anderen** `TB-…`-Nummer (zwei Tankfüllungen gleichen
   Betrags am selben Tag sind zwei Belege). Der Name (`contactName`) ist nur Hinweis (`schon_da_name_gleich`), nie Pflicht
   — der hochgeladene Beleg trägt die Tankstelle, die App den Namen der Person. Treffer → **kein Voucher**, Status
   `bereits_in_lexoffice`, gespeichert: Voucher-Id, Nummer, Datum, Betrag (nie der Name). Anzeige
   „Bereits in Lexoffice (Nr … · Datum · Betrag) — nicht erneut gesendet“ mit **„Doch senden“** (setzt `doch_senden`,
   Zeile → `wartet`, keine Suche mehr; Warnung „legt einen ZWEITEN Beleg an“) und **„Als erledigt markieren“** (grün,
   nichts wird gesendet). Fehler der Suche → nichts wird angelegt, Wiederholung per Backoff (`suche:…`).
3. **„Mit Lexoffice abgleichen“** (Block im Leitstand · Belege, Kraftstoff-Manager / GF / Admin): RPC
   `kraftstoff_lexoffice_abgleichen` → pg_net → Edge `{"aktion":"abgleichen"}` — dieselbe Suche für alle wartenden Zeilen
   (`wartet_freigabe`, `trocken`, `wartet`, `fehler` ohne Voucher, ohne POST-Versuch, ohne Lease), **nie ein POST**;
   markiert nur (Treffer → `bereits_in_lexoffice`; sonst „Mit Lexoffice abgeglichen: nicht vorhanden (HH:MM)“).
   Höchstens ein Abgleich je 2 Minuten; 1 Anfrage/s.

## AUS (Schlüssel fehlt)
Client: Abfrage und Bildschirm von gestern, Byte für Byte (geprüft: 125 Renderings/Abfragen/Edge-Läufe Basis vs. Branche
identisch). Edge: liest `read_from` in derselben Abfrage wie der Zuschnitt-Schlüssel; sonst der Lauf von gestern (Body
`aktion` wird ignoriert). SQL: keine bestehende Funktion neu definiert; neue Funktionen → 55000 / `[]` / `{}`.

## Objekte
- Migration `supabase/migrations/20261208032000_kraftstoff_lexoffice_schon_da.sql` (Status-Check + Spalten + neue
  Funktionen), Inverse `supabase/rollback/20261208032000_kraftstoff_lexoffice_schon_da_inverse.sql` (55000 bei AN;
  `bereits_in_lexoffice` → `wartet_freigabe`, nie ein Versand).
- Edge `supabase/functions/lexoffice-tankbeleg/` (`kern.js`: `schonDaTreffer`, `neueSchonDaSuche`, `abgleichLauf`;
  `index.ts`). Deploy wie bisher mit `--no-verify-jwt`.
- Client `src/modules/kraftstoff/lexofficeStatus.js`, `components/LexofficeStatus.jsx`, `components/LexofficeAbgleich.jsx`,
  `components/LeitstandBelege.jsx`. Keine Verbindung zur Lohnabrechnung.

## Bänke (DATEN ERFUNDEN)
`src/__tests__/lexoffice-schon-da-1208/kern-schon-da-1208.test.js` (Abgleich rein, falscher Lexware, AUS),
`src/__tests__/lexoffice-schon-da-1208/lexoffice-schon-da-1208-pglite.test.js` (Migration, Rechte, Ende-zu-Ende, Inverse),
`src/modules/kraftstoff/__tests__/lexoffice-schon-da-1208.test.jsx` (Abfrage, Texte, Pastillen, AUS),
`src/modules/kraftstoff/__tests__/lexoffice-schon-da-1208-browser.test.js` (Chromium, Aufnahmen 440/1280 hell/dunkel).

## Einschalten (Reihenfolge)
1. Migration 20261208032000 einspielen. 2. Edge `lexoffice-tankbeleg` deployen (`--no-verify-jwt`). 3. Client deployen.
4. Zählung (nur lesen): `docs/schalter/kraftstoff-lexoffice-schon-da-1208-zaehlen.sql`. 5.

```sql
update public.app_config set value = value || '{"kraftstoff:lexoffice_schon_da_1208":"an"}'::jsonb where key = 'read_from';
```
6. Im Leitstand „Mit Lexoffice abgleichen“ drücken (die wartenden Zeilen werden markiert, nichts gesendet).

## Zurück
```sql
update public.app_config set value = value - 'kraftstoff:lexoffice_schon_da_1208' where key = 'read_from';
```
Zeilen im Status `bereits_in_lexoffice` bleiben stehen (nichts wird gesendet); erst die Inverse setzt sie auf
`wartet_freigabe` zurück.
