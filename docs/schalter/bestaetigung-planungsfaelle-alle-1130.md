# Schalter `bestaetigung:planungsfaelle_alle_1130` — offene Planungs-Fälle aller Wochen

30.11.2026, Welle 3, Lot F3 (C03). Nur Client, keine Migration. Standard AUS (Schlüssel fehlt). Code : `src/modules/bestaetigung/planungsfaelleAlle.js`, `repository.js` (`rueckRepository.offeneFaelleAlle`, nur lesen), `components/UnbestaetigtBoard.jsx` (Abschnitt « PLANUNGS-FÄLLE »). Bank : `src/__tests__/v3-f3/c03-planungsfaelle-alle.test.jsx`.

Befund : Ein Planungs-Fall (`state:planungsfaelle`, gesetzt, wenn eine genehmigte Abwesenheit auf eine bestätigte Schicht fällt) war nur im Board SEINER Woche sichtbar und schließbar. Nach dieser Woche blieb er für immer « offen », ohne Bildschirm. Prod 30.11 : 2 offene Fälle aus einer Oktoberwoche.

## Was der Schalter tut
- AUS : nichts wird gelesen, das Board ist wie bisher.
- EIN (`"an"`) : unter den Fällen der Woche zeigt das Board « Offen aus anderen Wochen » — jeder offene Fall einer anderen Woche mit Woche, Name, Zeit, Beschreibung und demselben Knopf « Als entschieden markieren » (`rueckRepository.fallErledigt` : gleiches Recht `bestaetigung`, gleicher Verlauf-Eintrag). Kein Fall wird angelegt, verschoben oder gelöscht.

## Einschalten
```sql
update public.app_config set value = value || '{"bestaetigung:planungsfaelle_alle_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „unbest“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Lohnbuchhaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5744` (`view==="unbest"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
