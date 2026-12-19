# Runbook · Schalter `notation:hilfe_objektiv` — der Hilfetext der objektiven Note sagt, wie sie entsteht

14.11.2026 (P85, Zug 41, C-QM ; Quelle feat/qcm-nb1 @429fff8032, QCM K27.3b). Client:
`src/modules/notation/components/StellungnahmeBereich.jsx` (Hinweis unter „NOTEN-ÜBERSICHT“). Keine Migration.
Bänke: `src/__tests__/qcm/k4-qcm-nb1.test.js` (EIN), `src/__tests__/m5-t41-p85/p85-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod: „Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente.“
- EIN: „Objektive Note = Bestätigungs-Quote, laufend aus den Antworten gerechnet. LN-Termintreue, Tankbelege und
  Dokumente zählen nur, wenn sie hier per Knopf gebucht werden.“ Die Knöpfe bleiben. Nur Anzeige.
  Der Satz der Quelle zur Pünktlichkeit ist NICHT übernommen. Grund: Entscheid n°20 des Inhabers (05.09.2026, S65):
  der Check-in SCHLÄGT VOR, ein Mensch nimmt an, und eine angenommene Verspätung zählt zur GESAMTnote, nie zur objektiven
  (`AUTO_QUELLEN` ohne `puenktlichkeit`, `objektiveNote`). Belege: `src/modules/notation/__tests__/regeln.test.js` l.94,
  mod-notation 11 @402eab2dc4 ; Bank `src/__tests__/qcm/k4-qcm-nb1.test.js` K27.3b ③ prüft diese Regel am Rechenweg.

## Einschalten
```sql
update public.app_config set value = value || '{"notation:hilfe_objektiv": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'notation:hilfe_objektiv' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „notation“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6130` (`view==="notation"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
