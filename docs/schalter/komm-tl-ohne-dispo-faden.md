# Runbook · Schalter `komm:tl_ohne_dispo_faden` — Teamleiter ohne Dispo-Faden des Mitarbeiters (BA09-F2)

11.11.2026, M1.ba-09. Nur Client, keine Migration. Entscheidung M1 (PROTOKOLL §5) nach Wortlaut (203) :
« statistique, teamleiter, projektmanager n'ont par exemple pas de lien direct avec les mitarbeiter » — « ce n'est que
les abteilung ayant un lien direct avec les mitarbeiter qui doivent pouvoir contacter les profils et vice versa ».

Code : `src/modules/chat/logic.js` (`OHNE_MA_DIREKT`, `maFadenSichtbar`), `src/modules/chat/schalter.js` (`TL_OHNE_DISPO_FADEN`),
`src/modules/mitteilungen/warteschlange.js` (`sichtbareArten`/`anfragenWarteschlange`, Option `ohneMaFaden`),
`src/modules/mitteilungen/components/MitteilungenZentrale.jsx` (liest den Schalter).
Bank : `src/modules/mitteilungen/__tests__/ba09-f2-tl-ohne-dispo-faden.test.js` (beide Stellungen).
Offen (anderer Eigentümer, als FAUTE gemeldet) : Team › MITARBEITER in `dispoteam/komm/KommTeam.jsx:604` und die alte
Ansicht `msgs` in `App.jsx` lesen denselben Schalter erst nach ihrem Patch.

## Was der Schalter tut
- AUS (Standard, kein Eintrag) : wie heute — der Teamleiter sieht die Nachrichten der Mitarbeiter an die Disposition.
- EIN (`"an"`) : Teamleiter, Statistiker und Projektmanager sehen in den Anfragen (Mitteilungen-Zentrale) keine
  Mitarbeiter-Nachrichten mehr. Alle anderen Profile : unverändert. Es werden keine Daten gelöscht, kein Serverrecht ändert sich.

Das versteckt etwas vor einem Profil : deshalb AUS geliefert ; A schaltet nach Beweis.

## Einschalten
```sql
update public.app_config set value = value || '{"komm:tl_ohne_dispo_faden": "an"}'::jsonb where key = 'read_from';
```
Wirksam spätestens nach 5 Minuten (Konfig-Cache), ohne neues Deployment.

## Rücksprung
```sql
update public.app_config set value = value - 'komm:tl_ohne_dispo_faden' where key = 'read_from';
```

## Beweis
Als Teamleiter Kommunikation › Anfragen öffnen : vorher eine Zeile « Nachricht » eines Mitarbeiters, nachher keine ;
als Einsatzleitung dieselbe Zeile weiterhin da.
