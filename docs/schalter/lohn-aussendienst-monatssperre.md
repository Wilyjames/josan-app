# Runbook · Schalter `lohn.aussendienst_monatssperre` (13.11.2026 · M1.a3-app, faute A3-app-T10-01)

Client: `aussendienstMonatSperre` (`src/modules/lohn/components/nachweis/AussendienstKnopf.jsx`), aufgerufen beim
Klick auf « Außendienst » im Lohn › Nachweis. Bänke: `src/__tests__/audit3-1113/a3-app/A3-app-T10-01-aussendienst-monat-zu.rouge.test.jsx`,
`src/__tests__/audit3-1113/a3-app-fix/A3-app-T10-01-aussendienst-sperre-verhalten.test.js`. Keine Migration, keine Daten.

Befund: der Knopf schaltete `sd.aussendienst[maId]` auch an einem Tag eines geschlossenen Monats um; der VMA des Tages
änderte sich in Nachweis, Lohn-Monat, Büro und DATEV eines bereits bezahlten Monats (latent bis zum Abschluss 12/2026).

- AUS (Standard, kein Eintrag): nichts ändert sich, nichts wird gelesen; der Geste ist die von ee18deeb2c.
- EIN: der Klick liest den Monatsabschluss des Monats des TAGES. Geschlossen — oder nicht lesbar (H3, Entscheidung b) —:
  Toast mit dem Satz von `monatSperrSatz` (dieselbe Quelle wie das LN-Dossier), nichts wird geschrieben, kein Verlauf.

```sql
-- EIN (Geste des Eigentümers)
update public.app_config set value = value || '{"lohn.aussendienst_monatssperre": "ein"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'lohn.aussendienst_monatssperre' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.
