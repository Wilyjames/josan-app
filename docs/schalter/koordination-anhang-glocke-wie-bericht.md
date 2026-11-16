# Runbook · Schalter `koordination:anhang_glocke_wie_bericht` — die Glocke des nachgereichten Anhangs wie die des Berichts

11.11.2026 (rev-koordination 1111, R6). Client: `src/modules/koordination/repository.js` (`berichtAnlageNachreichen`),
Regel: `src/modules/koordination/logic.js` (`berichtAnlageNachgereichtNotifs`). Keine Migration. Bänke:
`src/__tests__/rev-koordination-1111/r6-anhang-glocke-profil-fuer-profil.test.js`,
`src/modules/koordination/__tests__/mod-koordination-1111-10-anhang-glocke-ohne-qm.test.js`.

## Was der Schalter tut
Wird zu einem schon abgegebenen Bericht ein Anhang nachgereicht, klingelt eine Glocke.

- AUS (Standard, kein Eintrag): wie bisher in Prod. Jedes Profil mit dem Recht `berichte_lesen` bekommt die Glocke.
  Nichts ändert sich.
- EIN: die Glocke geht an genau die Empfänger der Glocke des Berichts selbst (Entscheid 07.10. „Lesen heißt nicht
  benachrichtigt werden“): das Qualitätsmanagement liest weiter alles, bekommt diese Glocke aber nicht mehr.
  Dies NIMMT einem Profil eine Benachrichtigung: Entscheidung des Inhabers.

## Einschalten
```sql
update public.app_config set value = value || '{"koordination:anhang_glocke_wie_bericht": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'koordination:anhang_glocke_wie_bericht' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.
