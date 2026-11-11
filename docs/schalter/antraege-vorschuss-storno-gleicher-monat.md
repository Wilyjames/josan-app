# Runbook · Schalter `antraege:vorschuss_storno_gleicher_monat` — korrigierter Vorschuss-Abzug im selben Lohnmonat (E1)

11.11.2026, M1.ba-09 (Befund E1, MAJEURE, M2.audit-lohn `docs/AUDIT-1111/lohn.md` §7). Nur Client, keine Migration.
Code : `src/modules/antraege/repository.js` (`abzugStornieren`), `src/modules/antraege/schalter.js` (`STORNO_GLEICHER_MONAT`).
Bank : `src/modules/antraege/__tests__/ba09-e1-storno-gleicher-monat.test.js` (beide Stellungen).

## Was der Schalter tut
Der Lohn zieht einen Vorschuss im Monat M ab, merkt einen Fehler, nimmt den Abzug zurück (`abzugStornieren`) und will
den korrigierten Abzug im selben Monat M setzen.
- AUS (Standard, kein Eintrag) : wie heute — die Rücknahme verschiebt die Fälligkeit auf den 15. des Folgemonats ;
  der korrigierte Abzug im Monat M wird abgelehnt (« fällig erst im Lohn M+1 »), er geht erst einen Monat später.
- EIN (`"an"`) : die Rücknahme setzt die Fälligkeit auf den 15. des Monats der zurückgenommenen Zeile ; der korrigierte
  Abzug geht im selben Monat. Alle anderen Sperren bleiben (genehmigt, nie zweimal im selben Monat, nie mehr als der Rest,
  geschlossener Monat).

Ändert eine Lohnregel : deshalb AUS geliefert ; A schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"antraege:vorschuss_storno_gleicher_monat": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
```sql
update public.app_config set value = value - 'antraege:vorschuss_storno_gleicher_monat' where key = 'read_from';
```
## Beweis
Vorschuss genehmigen, im laufenden Fälligkeitsmonat 250 € abziehen, zurücknehmen (Grund), 300 € im selben Monat abziehen :
AUS → Ablehnung « fällig erst im Lohn … » ; EIN → Abzug 300 € im selben Monat.
