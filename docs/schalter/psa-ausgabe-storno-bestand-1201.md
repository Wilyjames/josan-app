# Schalter `psa:ausgabe_storno_bestand_1201` — PSA-Ausgabe stornieren, Bestand bei Ausgabe abbuchen

30.11.2026 (Schlüssel vom 01.12), M9 (C41, Fortsetzung). **Serverseitig und im Client** gelesen : Migration `supabase/migrations/20261130235200_psa_ausgabe_storno.sql` ; Client `src/modules/verwaltung/psaAusgabeBestand.js`, `components/PsaAusgabeErfassen.jsx`, Tür `psaArtikelAusgabeBuchen` (`src/modules/verwaltung/repository.js`, Ende der Datei). Daher in `docs/schalter/ETAT-CIBLE.json` (Bank t12). Neuer Schlüssel, Standard **AUS**.

Bänke : `src/modules/verwaltung/__tests__/psa-ausgabe-storno-pglite.test.js` (Server), `src/modules/verwaltung/__tests__/psa-ausgabe-storno-bestand.test.js` (Client, Bestand).

## Befund
- Eine falsch erfasste PSA-Ausgabe (falscher Mitarbeiter, falscher Artikel, doppelt) ließ sich nicht zurücknehmen : `psa_ausgaben` hat nur die Türen « anlegen » und « unterschreiben ». Der Mitarbeiter sollte eine PSA unterschreiben, die er nie bekommen hat, und wurde nach 7 Tagen daran erinnert.
- Eine Ausgabe bewegte den Bestand nicht (`psaArtikel[].bestand`, KV `state:verwaltung`) : der Mindestbestand-Radar zählte ausgegebene PSA weiter als vorhanden.

## Was der Schalter tut
| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard : AUS**) | Wie heute, Byte für Byte : kein Knopf « Stornieren », keine Abbuchung ; `psa_ausgabe_stornieren` verweigert (55000 « PSA-Storno ist ausgeschaltet ») ; die Tür `psaArtikelAusgabeBuchen` verweigert ; der Tick verhält sich wie vorher (es gibt keine stornierte Zeile). |
| `"an"` | Büro (`psa.write`) : Knopf « Stornieren » je nicht unterschriebener Ausgabe (Grund Pflicht) ; Abbuchung des Bestands beim Erfassen einer Ausgabe mit Artikel aus dem Bestand ; Rückbuchung beim Storno. |

## Storno — `psa_ausgabe_stornieren(p_id uuid, p_grund text)`
- Nur das Büro : `authorize('psa.write')` (Verwaltung, Geschäftsführung, Administrator). QM, Statistiker, Teamleiter, Materialwirtschaft (nur Lesen), der Mitarbeiter und anon : nein.
- Grund Pflicht, 3 bis 200 Zeichen (22023).
- Schon unterschrieben : verweigert (23514) — « die PSA ist beim Mitarbeiter, das ist eine Rückgabe, kein Storno ». Das Büro sieht den Knopf ausgegraut, mit diesem Satz als Hinweis.
- Idempotent : ein zweiter Storno gibt dieselbe Zeile zurück (`neu: false`), der erste Grund bleibt.
- Die Zeile BLEIBT (`storniert_am`, `storniert_von`, `storno_grund`) ; kein DELETE. Das Büro sieht sie als « storniert · Grund: … ».
- Der Mitarbeiter sieht sie nicht mehr unter « Meine Unterschriften » ; eine noch offene Seite kann sie nicht mehr unterschreiben (Sperre `trg_10_storniert_sperre`, 55000).
- Die 7-Tage-Erinnerung : eine stornierte Ausgabe läutet nicht mehr ; eine schon gesetzte, offene Glocke wird beim nächsten Tick zurückgezogen (`zurueckgezogen_am`, nie gelöscht). Der Tick (`psa_ausgabe_erinnern_ticken`, gleiche Signatur, gleiche Rechte) unterscheidet sich vom C41 in genau zwei Zeilen ; die Bank prüft den Diff der Körper.

## Bestand — Tür `psaArtikelAusgabeBuchen({ ausgabeId, artikelId, menge, richtung })`
- Nur der Client schreibt `state:verwaltung`, über dieselbe Warteschlange (`sSeriell`) und dieselbe Wache (`torWache("verwaltung")`) wie `psaArtikelSpeichern` / `psaBestellungLiefern` ; das Büro-Bildschirm fragt vorher dieselbe Wache wie « PSA & Kleidung » (`useSchreibWache("verwaltung", "psaArtikelSpeichern")`). Kein Server schreibt `state:verwaltung`.
- Ausgabe mit Artikel aus dem Bestand (`artikel_ref`) : `bestand − menge`, EINMAL. Stempel `psaArtikel[].ausgabeBuchungen[<Ausgabe-Id>]` im selben Schreiben wie der Bestand ; dieselbe Ausgabe (gleiche `client_request_id` → gleiche Id) bucht nie zweimal.
- Freier Artikel (ohne `artikel_ref`) : kein Bestand bewegt sich.
- Nie unter 0 : abgebucht wird, was da ist ; das Büro sieht VOR dem Speichern « reicht nicht » und danach « nur X abgebucht, Y fehlen — bitte Bestand prüfen ». Die Ausgabe wird trotzdem erfasst.
- Storno : zurückgebucht wird, was wirklich abgebucht wurde, EINMAL. Eine Ausgabe von vor dem Schalter (ohne Stempel) bucht nichts zurück.
- Der Mindestbestand-Radar liest denselben `bestand` : er schlägt an, sobald eine Ausgabe den Bestand unter `mindest` bringt.
- Keine Kostenposition : PSA kostet bei der Lieferung, nicht bei der Ausgabe.
- Schlägt die Abbuchung fehl (Wache, Netz, Kollision) : die Ausgabe ist erfasst, das Formular bleibt offen ; « Speichern » versucht die Abbuchung erneut (dieselbe Ausgabe, derselbe Stempel). Schlägt die Rückbuchung beim Storno fehl : Link « Bestand zurückbuchen » an der stornierten Zeile.

## Vor dem Umlegen (nur lesend)
```sql
select value ->> 'psa:ausgabe_storno_bestand_1201' from public.app_config where key = 'read_from';
select count(*) from public.psa_ausgaben where storniert_am is not null;   -- 0 erwartet
```

## Umlegen (Geste der Koordination, nach Zustimmung der Inhaberin)
```sql
update public.app_config set value = value || '{"psa:ausgabe_storno_bestand_1201": "an"}'::jsonb where key = 'read_from';
```
Lokal, dann Staging, dann Produktion. Staging : eine Ausgabe mit Bestandsartikel erfassen (Bestand −n), stornieren (Bestand +n) ; nochmals stornieren (nichts) ; eine unterschriebene Ausgabe : Knopf ausgegraut, Tür verweigert.

## Zurück
Sofort : `update public.app_config set value = value - 'psa:ausgabe_storno_bestand_1201' where key = 'read_from';` — kein Storno mehr, keine Abbuchung ; stornierte Zeilen bleiben storniert (der Tick läutet sie weiter nicht, der Mitarbeiter sieht sie nicht).
Vollständig (JAMAIS JOUÉ D'OFFICE) : `supabase/rollback/20261130235200_psa_ausgabe_storno_inverse.sql`, VOR den Umkehrungen des C41. Stellt den Tick des C41 byte-genau wieder her, nimmt Tür, Sperre, Bedingung und die drei Spalten heraus. ⚠ VERWEIGERT (55000), solange eine Ausgabe `storniert_am` trägt : kein Storno wird von Amts wegen verworfen. Die Stempel im KV (`ausgabeBuchungen`) bleiben ; sie stören nichts.

## Hinweise
- `storno_grund` ist für den Mitarbeiter über die RLS seiner eigenen Zeilen lesbar (Lese-Policy des C41 unverändert) : den Grund sachlich halten.
- Die Glocke einer stornierten Ausgabe wird erst beim nächsten täglichen Tick zurückgezogen, nicht im Moment des Stornos.
