# Schalter `psa:ausgabe_signatur_1130` — PSA ausgegeben, Unterschrift des Mitarbeiters ausstehend

30.11.2026, M9 (C41). **Serverseitig und im Client** gelesen : Migration `supabase/migrations/20261130170200_psa_ausgabe_signatur.sql` (Tabelle, zwei Türen, Tick), Job `supabase/migrations/20261130170210_psa_ausgabe_cron.sql` ; Client `src/modules/verwaltung/psaAusgabe.js`. Daher in `docs/schalter/ETAT-CIBLE.json` (Bank t12). Neuer Schlüssel, Standard **AUS**.

Bank : `src/modules/verwaltung/__tests__/psa-ausgabe-signatur-pglite.test.js`.

## Befund
Keine Datenzeile sagt « diese PSA wurde DIESEM Mitarbeiter ausgegeben, seine Unterschrift fehlt ».
- `psa_artikel` / `psa_bestellungen` : Bestand und Bestellungen, ohne Mitarbeiter ; die Kostenposition einer Lieferung hat `mitarbeiterId = null`.
- `state:psaq` / `psa_quittungen` : die einzige PSA-« Unterschrift », eine Bestätigung « PSA vollständig » JE EINSATZ, ohne Ausgabe, Menge oder Artikel (Spiegel des KV, Schlüssel `einsatz_ref`).
Eine fehlende Unterschrift lässt sich daher nicht nachfassen. Keine der beiden Tabellen kann eine Ausgabe tragen, ohne ihren Sinn zu ändern : neue Tabelle.

## Das Modell — `public.psa_ausgaben`
Eine Zeile = eine Ausgabe an einen Mitarbeiter : `id`, `mitarbeiter_id` (die Id aus den Stammdaten, ohne « ma: » — dieselbe wie `profiles.mitarbeiter_id`), `artikel_ref` (Artikel-Id des Bestands, optional), `artikel_name` (Artikel oder PSA-Art), `menge` (> 0), `ausgegeben_am`, `ausgegeben_von`, `unterschrieben_am` (leer = Unterschrift fehlt), `unterschrieben_von`, `unterschrift_sid` (die Schicht, in der unterschrieben wurde, optional), `client_request_id`.
- Lesen (RLS) : wer PSA liest (`psa.select` : Verwaltung, Geschäftsführung, Administrator, Statistiker, Teamleiter, Materialwirtschaft, QM — wie die PSA-Nachbartabellen) ; der Mitarbeiter nur SEINE Zeilen (`app_state_eigene_ids()`).
- Schreiben : niemand direkt (keine Schreib-Policy) ; nur über die zwei Türen.
- Der Bestand bewegt sich NICHT (eine Ausgabe ist hier keine Lagerbuchung).

## Türen
| Tür | Wer | Was |
|---|---|---|
| `psa_ausgabe_anlegen(mitarbeiter, artikel, menge, artikel_ref, ausgegeben_am, client_request_id)` | Büro (`psa.write` : Verwaltung, Geschäftsführung, Administrator) | legt die Ausgabe an ; Datum nie in der Zukunft ; gleiche `client_request_id` = gleiche Zeile |
| `psa_ausgabe_unterschreiben(id, sid)` | der Mitarbeiter selbst | nur SEINE Ausgabe, nur EINMAL (zweites Mal : « schon unterschrieben », die erste bleibt) ; Zeit und Konto setzt der Server |
| `psa_ausgabe_erinnern_ticken(now)` | nur `service_role` (der Job) | 7 Kalendertage (Berlin) nach `ausgegeben_am` ohne Unterschrift : EINE Glocke an den Mitarbeiter |

Alle : SECURITY DEFINER, `search_path = ''` ; `revoke` public, anon ; die zwei ersten `grant authenticated` (sie prüfen selbst), der Tick `revoke authenticated`, `grant service_role`.

## Die Erinnerung
- Id `psa-ausgabe:<id>:7`, typ `psa_ausgabe`, `wichtig`, Titel « PSA erhalten — bitte unterschreiben », Text « <Menge> × <Artikel> am <TT.MM.JJJJ> erhalten. Bitte im Profil unter „Meine Unterschriften“ unterschreiben. », Ziel `{tab: profil}`.
- Über die BESTEHENDE Tür `notification_upsert` (aufgerufen, nicht verändert), an jedes Profil von `glocke_empfaenger('ma:<id>')`.
- EINMAL je Ausgabe und Konto : eine schon gesetzte Glocke (gelesen, zurückgezogen oder nicht) wird nie neu gesetzt.
- Unterschrieben : keine Glocke ; eine noch offene wird zurückgezogen (`zurueckgezogen_am`, nie ein DELETE).
- Auch inaktiv, wenn `waechter_uhr.aktiv = false`. Ein Mitarbeiter ohne App-Konto : keine Glocke (gezählt als `ohne_empfaenger`).

## Der Job (Migration 20261130170210)
```sql
select cron.schedule('psa-ausgabe-erinnern', '23 6 * * *', $job$ select public.psa_ausgabe_erinnern_ticken(now()) $job$);
```
Einmal täglich (07:23 Berlin im Winter, 08:23 im Sommer). Vorher `cron.unschedule` des gleichnamigen Jobs (idempotent) ; ohne pg_cron : nichts, ein Hinweis. **Unter AUS tut der Befehl nichts** (`{"lauf":"aus"}`) : den Job zu setzen schaltet nichts ein.

## Was der Schalter tut
| Wert | Verhalten |
|---|---|
| fehlt / alles außer `"an"` (**Standard : AUS**) | Türen verweigern (« PSA-Ausgabe ist ausgeschaltet ») ; der Tick liest und schreibt nichts ; das Büro sieht unter « PSA & Kleidung » nichts Neues, der Mitarbeiter in « Meine Unterschriften » nichts Neues ; kein Aufruf. |
| `"an"` | Büro : Abschnitt « PSA-Ausgabe an Mitarbeiter » (erfassen + Liste mit « Unterschrift fehlt » / « unterschrieben ») ; Mitarbeiter : Zeile « PSA erhalten — bitte unterschreiben » mit Knopf ; der Tick erinnert nach 7 Tagen. |

## Vor dem Umlegen (nur lesend)
```sql
select value ->> 'psa:ausgabe_signatur_1130' from public.app_config where key = 'read_from';
select count(*) from public.psa_ausgaben;   -- 0 erwartet
select jobname, schedule from cron.job where jobname = 'psa-ausgabe-erinnern';
```

## Umlegen (Geste der Koordination, nach Zustimmung der Inhaberin)
```sql
update public.app_config set value = value || '{"psa:ausgabe_signatur_1130": "an"}'::jsonb where key = 'read_from';
```
Lokal, dann Staging, dann Produktion. Staging : eine Ausgabe an ein Test-Konto erfassen, als dieser Mitarbeiter unterschreiben ; ein zweites Mal muss « Schon unterschrieben » kommen.

## Zurück
Sofort : `update public.app_config set value = value - 'psa:ausgabe_signatur_1130' where key = 'read_from';` — Türen zu, Tick inert, Bildschirme leer ; die Zeilen bleiben.
Vollständig (JAMAIS JOUÉ D'OFFICE) : `supabase/rollback/20261130170210_psa_ausgabe_cron_inverse.sql`, dann `supabase/rollback/20261130170200_psa_ausgabe_signatur_inverse.sql` — nimmt NUR die neuen Objekte heraus (Tabelle mit Policy und Trigger, drei Funktionen, Job). ⚠ Die Umkehrung VERWEIGERT (55000), solange `psa_ausgaben` eine Zeile trägt : keine Ausgabe, keine Unterschrift wird von Amts wegen verworfen. Erst entscheidet die Koordination über die Zeilen (Export : Befehl im Kopf der Datei), dann läuft die Umkehrung auf einer leeren Tabelle (M9 30.11, 9a96b08124). Gesetzte Glocken bleiben.

## Nicht enthalten (Vorschlag)
- Ausgabe zurücknehmen / stornieren (Fehlerfassung) : heute keine Tür ; eine falsche Ausgabe erinnert einmal.
- Bestand abbuchen bei Ausgabe (`psa_artikel.bestand` lebt im KV `state:verwaltung`).
- Eine Unterschrift als Bild (Signaturfeld) : heute zählt der angemeldete Klick, wie bei `psaq`.
- M9 (30.11) : Storno und Bestandsabbuchung sind gebaut, unter eigenem Schalter `psa:ausgabe_storno_bestand_1201` (AUS) — Fiche `docs/schalter/psa-ausgabe-storno-bestand-1201.md`, Migration `20261130235200_psa_ausgabe_storno.sql`.
