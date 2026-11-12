# Schalter `read_from["lohn:freigabe_monat_garde"]` — keine Lohn-Freigabe in einem abgeschlossenen Monat

M2.s-chantier für s-paie, 11.11.2026. Wagon PR-lohn-c-02 (Auftrag M2.chef-serveur 13:13Z).
Migration `20261111420900_s_lohn_freigabe_monat_garde_schalter.sql`.
Bank : `src/__tests__/m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js`.

## Befund

Zwei Lohnbüros arbeiten gleichzeitig. Büro A öffnet die Freigabe, Büro B schließt den Monat
(`state:monatsabschluss`), danach schreibt A die Freigabe-Karte (`state:lohnfreigabe`) mit einem
Eintrag `"<monat>|<mitarbeiterId>"` dieses Monats. Der Client prüft `monatZu()` gegen seinen
alten Stand ; der Server prüft heute nichts → die Freigabe landet im geschlossenen Monat.

## Was der Schalter tut

Ort : `public.app_config`, Zeile `key = 'read_from'`, Eintrag `"lohn:freigabe_monat_garde"`.
Server : `public.lohn_freigabe_monat_garde_an()`, Auslöser `trg_17_lohn_freigabe_monat_garde`
(BEFORE INSERT OR UPDATE auf `app_state`, WHEN `state:lohnfreigabe` / `demo:state:lohnfreigabe`).

| Wert | Schreiben von `state:lohnfreigabe` |
|---|---|
| fehlt / alles ausser `"an"` (**Standard : AUS**) | wie heute, ohne Prüfung. |
| `"an"` | Jeder Eintrag, der **hinzukommt, wegfällt oder sich ändert** und dessen Monat (`rec.monat`, sonst der Teil vor `|`) laut `lohnmonat_geschlossen` geschlossen ist → Ablehnung `42501`, Meldung `Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen`, HINT `lohnfreigabe_monat_zu`. Nichts wird geschrieben. |

- Gilt für beide Wege : `sSet` (ganze Karte) und `kv_zeilen_setzen` (Zeilen-Tür, Domäne `lohnfreigabe`), weil beide `app_state` aktualisieren.
- Unveränderte Einträge geschlossener Monate stören nicht ; offene Monate gehen durch.
- Keine Prüfung für `service_role` und ohne Claims (Wartung).
- Der Auslöser lehnt nur ab ; er ändert und löscht nie etwas.
- Rechte : nur die Lohn-Freigabe in einem geschlossenen Monat wird verweigert. Kein Rollen-Recht ändert sich (Bank : 16 Rollen + MA, Monat offen : AN = AUS).
- Lohnberechnung : unverändert. Eine Korrektur eines geschlossenen Monats geht wie bisher über das Wiedereröffnen in der App.

## Client (M1.c-lohn1)

Die App muss `42501` mit HINT `lohnfreigabe_monat_zu` als « Monat inzwischen abgeschlossen » anzeigen
und den Stand neu laden. Erst danach umlegen.

## Vor dem Umlegen (Staging, dann Prod ; nur lesend, Zahlen)

```sql
select count(*) as eintraege
  from public.app_state s, jsonb_each(s.value::jsonb) e(k, v)
 where s.key = 'state:lohnfreigabe'
   and public.lohnmonat_geschlossen(coalesce(e.v ->> 'monat', split_part(e.k, '|', 1)), '');
```
= Einträge in heute geschlossenen Monaten (nur Zahl ; diese bleiben, solange niemand sie ändert).

## Umlegen

```sql
update public.app_config set value = value || '{"lohn:freigabe_monat_garde": "an"}'::jsonb where key = 'read_from';
```
Danach (Staging, Lohn-Konto) : Freigabe in einem geschlossenen Monat → Meldung ; in einem offenen Monat → geht.

## Zurück (sofort, ohne Auslieferung)

```sql
update public.app_config set value = value - 'lohn:freigabe_monat_garde' where key = 'read_from';
```
