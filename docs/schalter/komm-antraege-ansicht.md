# Runbook · Schalter `komm:antraege_ansicht` — Team › Anträge nur mit der Ansicht « antr » (rev dispoteam, P085-1 / P087-F1)

11.11.2026. Nur Client, keine Migration. Code: `src/modules/dispoteam/komm/kommRubriken.js` (`antraegeSichtbar`,
`ANTR_SCHALTER`), `src/modules/dispoteam/komm/KommTeam.jsx` (Rail, Panel, Zähler, Faden « Eingänge »).
Bank: `src/__tests__/rev-dispoteam-1111/parcours/p085-komm-antraege-ohne-recht.test.jsx` (beide Stellungen).

## Was der Schalter tut

Heute zeigt Team die Rubrik « Anträge » (Namen, Typ, Daten, Begründung, « Zu entscheiden · n ») JEDEM Profil, auch
einem ohne die Ansicht `antr` (z. B. Materialwirtschaft, `DISPO_ALLOW.material`). Regel des Inhabers (27.10.2026,
roles.js ANSICHT_BRAUCHT) : « kein sichtbarer Menüpunkt ohne Recht ».

- Schalter AUS (Standard, kein Eintrag) : wie heute — jeder sieht die Rubrik.
- Schalter EIN (`"an"`) : ein Profil, dessen Ansichten `antr` NICHT enthalten, sieht weder die Rubrik noch ihren Zähler ;
  der Faden « Eingänge » öffnet sie nicht mehr. Profile mit `antr` : unverändert. Ohne Ansichtenliste (älterer Aufruf,
  DEV-Welt) : unverändert. Keine Daten werden gelöscht, kein Recht am Server ändert sich.

Das versteckt etwas vor einem Profil : **Entscheidung des Inhabers** (le propriétaire), deshalb AUS geliefert.

## Einschalten

```sql
update public.app_config set value = value || '{"komm:antraege_ansicht": "an"}'::jsonb where key = 'read_from';
```

Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung

```sql
update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from';
```
