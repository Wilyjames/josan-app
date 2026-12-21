# Schalter `kraftstoff:lexoffice_streng_1208` (Client + Server + Edge) — vor der Freigabe in Lexoffice prüfen, sonst ablehnen

08.12.2026, M3, Branche `m3/lexoffice-streng-1208` (ab `4e584ef31b`). Inhaberin (wörtlich): « à l'envoi du Tankbeleg ça doit
prüfen si le même Tankbeleg est déjà à Lexoffice, sinon ça doit refuser ». Wirkt NUR zusammen mit
`kraftstoff:lexoffice_schon_da_1208` (beide „an“).

## Was AN tut
1. **„Freigabe bestätigen“** (und „Erneute Freigabe“ einer Einheit OHNE Voucher): der Client fragt VOR
   `kraftstoff_lexoffice_freigeben` synchron die Edge `lexoffice-tankbeleg` (`{"aktion":"pruefen","beleg_id","teil_id","betrag"}`,
   Authorization = Jeton der Person, `supabase.functions.invoke`, Frist 30 s). Die Edge prüft den Jeton (`auth.getUser`), lässt
   das Recht vom Server prüfen (RPC `kraftstoff_lexoffice_streng_auftrag` MIT dem Jeton: Schlüssel, Konto,
   `kraftstoff.bearbeiten` oder `sonder.vollzugriff`) und sucht dann in der Lexware-`voucherlist` wie der Versandlauf (gleicher
   Betrag auf den Cent — der im Formular eingegebene —, Datum ±1 Tag, nicht voided, keine andere TB-Nummer).
   - Treffer → **abgelehnt**: „Dieser Tankbeleg ist bereits in Lexoffice (Nr …, TT.MM.JJJJ, 0,00 €) — nicht gesendet“
     (rote Pastille an der Einheit + Toast); die Zeile wird `bereits_in_lexoffice` (`kraftstoff_lexoffice_schon_da_melden`,
     Quelle `abgleich`). Keine Freigabe.
   - Lexware nicht erreichbar / Fehler / Frist / unlesbare Antwort → **abgelehnt**: „Prüfung bei Lexoffice nicht möglich —
     später erneut. Nicht gesendet.“ (Formular bleibt offen). Nie eine ungeprüfte Freigabe.
   - Jeton fehlt/ungültig → 401, ohne Recht → 403 („Keine Berechtigung …“) → abgelehnt.
   - Kein Treffer → die Freigabe läuft wie bisher.
   - TROCKEN (kein Lexoffice-Schlüssel): nichts kann zu Lexware gehen → keine Prüfung, Freigabe wie bisher; der Versandlauf
     prüft ohnehin vor jedem POST, sobald der Schlüssel da ist.
2. **„Doch senden“ entfällt**: Knopf weg; Server `kraftstoff_lexoffice_doch_senden` → 55000; Edge ignoriert `doch_senden`
   im Versandlauf (Suche vor dem POST für alle Zeilen; `schon_da_melden` darf solche Zeilen markieren, das Flag fällt).
   „Als erledigt markieren“ bleibt.
3. Die Suche des Versandlaufs vor dem POST bleibt (doppelte Sicherung).
4. **EN AMONT (2. Anweisung der Inhaberin, 08.12: « la Prüfung Lexoffice doit se faire EN AMONT, et lorsqu'un Beleg est
   déjà dans Lexoffice il ne doit plus pouvoir être envoyé »)**:
   - Sobald eine wartende Einheit (Zeile entsteht mit der Prüfung „geprüft“) im Leitstand / an der Prüfung angezeigt wird
     (jede Neulesung, also auch nach einem Abgleich), prüft der Client sie VORAB (`{"aktion":"pruefen","vorab":true}`):
     höchstens einmal je Einheit, solange sich nichts ändert (Client: id + `aktualisiert_am`; Server: `abgleich_am ≥
     aktualisiert_am` → die Edge ruft Lexware gar nicht), eine Anfrage je 500 ms (2/s), nur für Kraftstoff/GF/Admin.
     „Nicht vorhanden“ wird notiert (`abgleich_am`); Treffer → sofort „Bereits in Lexoffice …“, kein Sende-Knopf.
   - Der Versandlauf (Cron) prüft zusätzlich vor dem Senden die noch nie geprüften Einheiten
     (`kraftstoff_lexoffice_vorab_holen`, 20 je Lauf, gleicher Takt 2 req/s, nie ein POST). Hinweis: der Cron ruft die Edge
     nur, wenn etwas zu senden ist (`ticken` unverändert) — die Vorabprüfung hängt sonst an der Anzeige.
   - `bereits_in_lexoffice` / `gesendet` können NIE mehr gesendet werden: Knopf weg; `kraftstoff_lexoffice_freigeben` → 55000
     (AUS: Zustand zurück, wie gestern); `erneut_freigeben` → 55000 (schon bisher); Edge `pruefen` → schon_da; kein
     „Doch senden“. Ausnahme bleibt: „Erneut“ einer Einheit MIT App-Voucher (aufgegeben, Anhang fehlt) lädt nur Anhänge
     nach, legt keinen zweiten Beleg an.

## AUS
Eine der beiden Schlüssel fehlt: Client = Bildschirm/Gesten von `schon_da_1208` (bzw. davor), Byte für Byte; Edge = 401
„Unauthorized“ / 405 wie gestern für jeden Aufruf ohne Plattform-Schlüssel, kein CORS, kein Lexware, kein getUser;
`doch_senden` und `schon_da_melden` verhalten sich wie in 20261208032000 (Bank: gleiche Antworten und Zeilen vor/nach
der Migration).

## Objekte
- Migration `supabase/migrations/20261208033000_kraftstoff_lexoffice_streng.sql`: neu `kraftstoff_lexoffice_streng_an()`,
  `kraftstoff_lexoffice_streng_auftrag(text,text)` (authenticated), `kraftstoff_lexoffice_vorab_holen(int)` (service_role);
  neu definiert `kraftstoff_lexoffice_doch_senden`, `kraftstoff_lexoffice_schon_da_melden`, `kraftstoff_lexoffice_freigeben`
  (je nur eine Streng-Verzweigung). Inverse `supabase/rollback/20261208033000_kraftstoff_lexoffice_streng_inverse.sql`
  (55000 bei AN; Körper von 032000 / 005130 Byte für Byte).
- Edge `supabase/functions/lexoffice-tankbeleg/` (`kern.js`: `strengAn`, `pruefenAnfrage`, `vorabLauf`; `index.ts`: Aktion `pruefen` (+ `vorab`), Vorabprüfung im Lauf,
  OPTIONS 204 + CORS nur unter AN). Deploy weiter `--no-verify-jwt` (die Funktion prüft den Jeton selbst);
  braucht `SUPABASE_ANON_KEY` (Standard-Secret der Plattform).
- Client `src/modules/kraftstoff/lexofficeStatus.js` (`lexofficeStrengAn`, `lexofficeVorabPruefen`, `strengAntwort`, `lexofficeVorabPlanen`, `strengGesperrt`),
  `components/LexofficeStatus.jsx`. Keine Verbindung zur Lohnabrechnung (kein Lohnbetrag ändert sich).

## Bänke (DATEN ERFUNDEN)
`src/__tests__/lexoffice-streng-1208/edge-streng-1208.test.js` (kern + index.ts mit falschem Supabase/Lexware: Treffer, kein
Treffer, Lexware down, 401, 403, 409, CORS, Doch senden ignoriert, AUS 401/405 Byte für Byte),
`src/__tests__/lexoffice-streng-1208/lexoffice-streng-1208-pglite.test.js` (Migration, AUS = vorher, Rechte, Inverse),
`src/modules/kraftstoff/__tests__/lexoffice-streng-1208.test.jsx`, `…/lexoffice-streng-1208-browser.test.js` (Chromium,
Aufnahmen 440/1280 hell/dunkel).

## Einschalten (Reihenfolge)
1. `kraftstoff:lexoffice_schon_da_1208` ist AN (Voraussetzung). 2. Migration 20261208033000. 3. Edge deployen
(`--no-verify-jwt`). 4. Client deployen. 5. Zählung: `docs/schalter/kraftstoff-lexoffice-streng-1208-zaehlen.sql`. 6.
```sql
update public.app_config set value = value || '{"kraftstoff:lexoffice_streng_1208":"an"}'::jsonb where key = 'read_from';
```

## Zurück
```sql
update public.app_config set value = value - 'kraftstoff:lexoffice_streng_1208' where key = 'read_from';
```
(„Doch senden“ und die Freigabe ohne Vorabprüfung sind sofort zurück; erst danach ggf. die Inverse.)
