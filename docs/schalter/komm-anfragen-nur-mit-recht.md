# Runbook · Schalter `komm:anfragen_nur_mit_recht` — Anfragen nur mit Entscheidungsrecht (FAUTE-A2-partiels-03)

13.11.2026, M2.a2-partiels (Audit 1113, lot partiels). Nur Client, keine Migration.

Befund : `src/modules/mitteilungen/warteschlange.js` (`sichtbareArten`) zählte « LN prüfen » (`ln`) und « Bewerten »
(`stellungnahme`) schon mit der bloßen ANSICHT als Arbeit. Teamleiter und QM haben die Ansicht, aber kein Schreibrecht
(`darfSchreiben("ln")`, `darfSchreiben("notation")` = falsch ; roles.js `ln`, `notation`, Anordnung vom 24.10).
Die Kopfregel derselben Datei : « Wer etwas nur sehen darf, bekommt hier nichts zu tun angezeigt » — wie `material`.

Code : `src/modules/mitteilungen/schalter.js` (`ANFRAGEN_NUR_MIT_RECHT`, `anfragenNurMitRechtAn`),
`src/modules/mitteilungen/warteschlange.js` (`sichtbareArten`, Option `nurMitRecht`, Standard = Schalter).
Bank : `src/__tests__/audit-a2-partiels-1113/mitteilungen.test.js` (beide Stellungen).

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute — die Ansicht genügt.
- EIN (`"an"`) : `ln` und `stellungnahme` erscheinen in den Anfragen (Mitteilungen-Zentrale und Team › Anfragen) nur
  für Profile mit Schreibrecht im Bereich `ln` bzw. `notation` (Standard : ln = master, chefin, lnb ; notation =
  master, chefin, einsatzleiter ; Überschreibungen der Rechte-Matrix gelten). Die Bildschirme LN und Stellungnahme
  selbst bleiben für alle mit Ansicht lesbar. Keine Daten gelöscht, kein Serverrecht geändert.

Das nimmt einem Profil etwas aus der Arbeitsliste : deshalb AUS geliefert ; A schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"komm:anfragen_nur_mit_recht": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'komm:anfragen_nur_mit_recht' where key = 'read_from';
```

## Beweis
Als Teamleiter (oder QM) Kommunikation › Anfragen öffnen : vorher Zeilen « LN prüfen » / « Bewerten » (wenn offen),
nachher keine ; als LN-Büro (lnb) die LN-Zeilen weiterhin da, als Einsatzleitung die Bewertungen weiterhin da.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5810` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
