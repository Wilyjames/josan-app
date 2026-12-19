# Runbook · Schalter `qm:kontrolle_je_besuch` — eine QM-Kontrolle je Besuch

14.11.2026 (P84, Zug 41, C-QM ; Quelle feat/qcm-los-q1 @e7660513e3, QCM D8 vom 30.10.2026). Client:
`src/lib/kontrolle.js` (`kontrolleBesuchZeitraum`, rein), Anzeige/Ablage in `src/modules/phasec/PhaseCSchirme.jsx`.
Keine Migration. Bänke: `src/__tests__/qcm-los-q1/qcm-los-q1.test.js` (EIN), `src/__tests__/m5-t41-p84/p84-schalter-aus.test.js` (AUS).

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Der Kontrollbogen bekommt den Einsatzzeitraum der ganzen Baustelle
  (`art: "einsatzzeitraum"`) : eine Kette je Baustelle, ein zweiter Besuch wird eine neue Version desselben Bogens.
- EIN: der Besuch schlüsselt die Kette (die Tage des Besuchs, `art: "gewaehlt"`) : zwei Besuche sind zwei Bögen.
  Der Einsatzzeitraum der Baustelle reist daneben mit (`einsatzVon`, `einsatzBis`, `monate`). Bestehende Bögen bleiben.

## Einschalten
```sql
update public.app_config set value = value || '{"qm:kontrolle_je_besuch": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'qm:kontrolle_je_besuch' where key = 'read_from';
```
Keine Daten nachzuspielen: unter EIN angelegte Besuchs-Bögen bleiben bestehen, neue werden wieder je Baustelle geführt.

**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:3284` (`screen==="dispo"`), `src/legacy/App.jsx:5244` (`PhaseCTor`).
