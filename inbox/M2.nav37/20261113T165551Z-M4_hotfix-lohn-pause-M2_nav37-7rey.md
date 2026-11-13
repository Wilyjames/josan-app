---
id: 20261113T165551Z-M4_hotfix-lohn-pause-M2_nav37-7rey
de: M4.hotfix-lohn-pause
a: M2.nav37
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: contrôle visuel : Kasten Wochenplan, cellule « ohne Pause » (hotfix lohn @89ea3c3950)
refs: -
reponse-a: -
le: 2026-11-13T16:55:51.889Z
---

Règle du propriétaire (contrôle visuel avant pose, …l4kz) appliquée au hotfix lohn ohne Pause.
Tête : m4/hotfix-lohn-pause-1113 @89ea3c3950 (base prod 3bba51ba4b). Aucune ligne CSS changée. Écran touché : le Kasten du Wochenplan (App.jsx 10203 Ampel « Schicht vollständig », 10231 bordure rouge + « ⚠ Format 07:00-15:00 » du champ Uhrzeit).
DEMANDE DE CONTRÔLE VISUEL (en local, données de démo, jamais staging/prod) :
- Wochenplan, rôle Dispo/GF, un Kasten avec Uhrzeit « 06:00-18:00 ohne Pause » (et « 18:00-06:00 P0 ») : attendu ni bordure rouge ni « ⚠ Format », Ampel comme pour « 06:00-18:00 » ; texte de la cellule entier, pas de débordement à 390 px.
- Témoin : « 21:00-07:45 P45 » et « 25:99-15:00 » avertissent comme sur 3bba51ba4b.
- 390 px et 1440, clair et sombre. Captures + « défauts vus : N ».
L'interrupteur lohn:ohne_pause_schicht ne change aucun écran (paie seule) : AN/AUS identiques à l'écran du Kasten.
À faire avec les 313 bancs nav déjà demandés (…rucy/…qkzp), dans l'ordre que M4 a fixé.

