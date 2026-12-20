# Runbook · Schalter `planung:edit_monat_zu` (13.11.2026 · M1.a3-app, fautes A3-app-T3-01 et A3-app-T3-02)

Client: `PlanEdit` in `src/legacy/App.jsx` — `teamVomVortag` (l.7917) und (folgt, T3-02) `dupB` (l.8487), gelesen über
`stammSchalterAn` (`src/data/backendFlag.js#schalterAn`, Wert `"an"`). Bänke:
`src/__tests__/audit3-1113/a3-app/A3-app-T3-01-team-vom-vortag-monat-zu.rouge.test.js`,
`src/__tests__/audit3-1113/a3-app/A3-app-T3-02-kasten-duplizieren-monat-zu.rouge.test.js`,
`src/__tests__/audit3-1113/a3-app-fix/A3-app-T3-01-02-plan-monat-zu-schalter.test.js`. Keine Migration, keine Daten.

Befund: « 👥 Team vom Vortag » und « Duplizieren » eines Kastens schrieben auch in einen geschlossenen Monat —
Schichten mit Uhrzeit und Namen entstanden in einem bereits bezahlten Monat. Alle Nachbargesten (`setP`, `einplanen`,
`addB`, `addForDay`, `delSchicht`, `toggleDay`, `setTitle`) fragen den Monat schon. Die Server-Tür T14 ist AUS.

- AUS (Standard, kein Eintrag): nichts ändert sich; die beiden Gesten sind die von ee18deeb2c.
- EIN: « Team vom Vortag » auf einem Tag eines geschlossenen Monats → Toast « <Monat> — Monat abgeschlossen: keine
  Änderung mehr möglich. », nichts wird geschrieben. « Duplizieren » in einer Woche mit einem Tag eines geschlossenen
  Monats → derselbe Toast (dieselbe Tür wie « + Baustelle », `wocheSperrt`), nichts wird kopiert.

Wer verliert was (bei EIN): Einsatzleitung, Geschäftsführung, Administrator — die zwei Gesten in einer Woche eines
geschlossenen Monats. Kein anderer Profil, keine Ansicht, kein Lesen. Wer dort wirklich ändern muss, öffnet den Monat
(Monatsabschluss › wieder öffnen, mit Grund) wie für jede andere Schicht.

```sql
-- EIN (Geste des Eigentümers)
update public.app_config set value = value || '{"planung:edit_monat_zu": "an"}'::jsonb where key = 'read_from';
-- AUS
update public.app_config set value = value - 'planung:edit_monat_zu' where key = 'read_from';
```
Der Client liest `read_from` alle fünf Minuten neu.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
