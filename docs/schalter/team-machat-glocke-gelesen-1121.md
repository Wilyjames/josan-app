# Runbook · Schalter `team:machat_glocke_gelesen_1121` — das alte MaChat (ma.team = alt) liest « Neue Mitteilung » mit, wenn der Dispo-Faden gelesen ist

21.11.2026, M8.material (Nacht 20→21.11, n°147, von lnw übernommen — M6 ojns ; Befund gi8f). Nur Client, keine Migration, kein Recht geändert. Standard AUS.

Befund : Der neue Team-Faden (DispoFaden.jsx) setzt unter `team:dispofaden_glocke_gelesen_1121` (Produktion : an) die Glocke `mitteilung:<msgId>:ma:<maId>` jeder gelesenen Dispo-Nachricht auf gelesen (n°36). Das alte MaChat (Rückfall `ma.team = alt`, App.jsx `function MaChat`) setzte nur die Lesequittung (`rm:true`) ; die Glocke blieb in « Für dich » ungelesen und gezählt.

Warum ein NEUER Schalter und nicht `team:dispofaden_glocke_gelesen_1121` : jener steht in der Produktion auf « an » — der Code wäre beim Ausrollen sofort scharf. Die Regel der Lose : neuer Schalter, AUS.

Code : `src/modules/maTeamB1/maChatGlocke.js` (`MACHAT_GLOCKE_SCHALTER`, `maChatGlockeAn`, `maChatGlockenLesen`, `useMaChatGlocke`) — dieselben Regeln wie der neue Faden (`fadenGlockenOffen`, `glockenLesen` aus dispoFaden.js). In `src/legacy/App.jsx` zwei Ersetzungen bestehender Zeilen (Import l.12, Aufruf am Ende der `seg`-Zeile von MaChat) : 22520 Zeilen wie vorher, keine Zeile eingefügt (Grenze 22520 nicht angehoben).
Bank : `src/__tests__/m8-nuit-1121/machat-glocke-gelesen.test.jsx`.

## Was der Schalter tut
- AUS (Standard : kein Eintrag, `""`, `"aus"`, `"ein"`, `true`, `"AN"`) : der Effekt kehrt sofort zurück — keine Lesung der Glocke, kein Abonnement, die Darstellung wie heute.
- EIN (`"an"`) : Segment « Dispo » offen, Lesequittung gilt (eigener Blick, nie in der Nur-Ansicht) → die ungelesenen Glocken der Dispo-Nachrichten DIESES Fadens werden gelesen gesetzt, einmal pro Glocke und Montage, im HINTERGRUND (der Faden wartet nie). Glocken anderer Nachrichten, anderer Typen oder anderer Mitarbeiter : nie. Danach liest sich die Glocke neu.

## Grenzen
- Nur der Rückfall `ma.team = alt` ; der neue Faden hat seinen eigenen Schalter.
- Keine Bereinigung alter ungelesener Glocken außerhalb des geöffneten Fadens.

## Einschalten
```sql
update public.app_config set value = value || '{"team:machat_glocke_gelesen_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6, nach dem Ja von M3).

## Rücksprung
Eintrag entfernen. Nichts ist zu reparieren : gelesen gesetzt wurde nur, was der Mitarbeiter im Faden gelesen hat.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20012` (`MaChat`).
