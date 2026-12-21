# Runbook · Schalter `ma:plan_nur_echter_storno` — im MA-Plan schweigt nur die echte Stornierung (FAUTE-A2-partiels-04)

13.11.2026, M2.a2-partiels (Audit 1113, lot partiels). Nur Client, keine Migration.
Entscheidung des Inhabers (13.11, 05:06Z) : die Regel PR-ma-f-06 n°116 gilt.

Befund : `src/modules/ma/maPlanLogik.js` (`wochenBlickTage`) machte aus JEDEM `wirk.zaehlt === false` den Punkt
« storno ». `maWocheKalender.jsx` blendet « storno » aus : der Tag hieß « frei », der Knopf war aus. Betroffen :
« Ausfall · Entscheidung offen », « Ausfall · unbezahlt », « Nicht durchgeführt ». Die Regel n°116
(`src/components/MaSearch.jsx`, PR-ma-f-06 ; `src/modules/ln/logic.js`) : nur die stornierte Schicht schweigt.

Code : `src/modules/ma/stornoSchalter.js` (`NUR_ECHTER_STORNO`, `nurEchterStornoAn`, `stornoUndLabel`),
`src/modules/ma/maPlanLogik.js` (`wochenBlickTage`, Option `nurEchterStorno`, Standard = Schalter),
`maWocheKalender.jsx` und `maPlanSchirm.jsx` (Wortlaut : der echte Status, wenn gesetzt).
Bank : `src/__tests__/audit-a2-partiels-1113/ma-plan-echter-storno.test.jsx` (beide Stellungen).

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute, Byte für Byte (Bank : AUS ändert nichts).
- EIN (`"an"`) : nur `wirk.label === "Storniert"` (lib/lohn.js) ergibt « storno ». Jede andere Schicht mit
  `wirk.zaehlt` falsch bleibt SEINE Schicht : Tag belegt, Knopf aktiv, Wortlaut = ihr echter Status
  (z. B. « Ausfall · Entscheidung offen »). Keine Daten geändert, kein Serverrecht geändert, kein Lohn berührt.

Es ändert, was der Mitarbeiter sieht : deshalb AUS geliefert ; der Poseur schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:plan_nur_echter_storno": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'ma:plan_nur_echter_storno' where key = 'read_from';
```

## Beweis
Lokal (nie auf Staging/Prod öffnen) : ein MA mit einer Schicht « Ausfall · Entscheidung offen » — AUS : der Tag
heißt « frei » ; EIN : der Tag zeigt die Schicht mit diesem Status. Eine stornierte Schicht bleibt in beiden Stellungen still.
